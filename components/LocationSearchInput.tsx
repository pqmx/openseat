import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { showLocation } from 'react-native-map-link';
import type { MapId } from 'react-native-map-link';
import { supabase } from '../lib/supabase';
import { useSessionContext } from '../hooks/use-session-context';

async function invokeWithRetry(
  fnName: string,
  body: Record<string, unknown>,
  retries = 2,
): Promise<{ data: any; error: any }> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const { data, error } = await supabase.functions.invoke(fnName, { body });
    if (!error) return { data, error: null };
    // Only retry on network/fetch errors, not on application-level errors
    if (attempt < retries && error.message?.includes('Failed to send')) {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      continue;
    }
    return { data, error };
  }
  return { data: null, error: new Error('Max retries exceeded') };
}

const MAPS_APP: Record<string, MapId> = {
  apple: 'apple-maps',
  google: 'google-maps',
};

export type PlaceResult = {
  placeId: string;
  mainText: string;
  secondaryText: string;
};

export type PlaceDetails = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onPlaceSelected: (place: PlaceDetails) => void;
  placeholder?: string;
};

export default function LocationSearchInput({
  value,
  onChangeText,
  onPlaceSelected,
  placeholder = 'e.g. Powell Library, Janss Steps...',
}: Props) {
  const { currentUser } = useSessionContext();
  const preferred = currentUser?.preferredMaps;

  const [predictions, setPredictions] = useState<PlaceResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);

  // Session token groups autocomplete + details for lower billing
  const sessionTokenRef = useRef(generateSessionToken());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track whether user just selected a place to avoid re-fetching
  const justSelectedRef = useRef(false);

  function generateSessionToken() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  const fetchPredictions = useCallback(async (input: string) => {
    if (input.trim().length < 2) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }

    setIsSearching(true);
    try {
      const { data, error } = await invokeWithRetry('places-autocomplete', {
        input,
        sessionToken: sessionTokenRef.current,
      });

      if (error) throw error;

      const results: PlaceResult[] = data?.predictions ?? [];
      setPredictions(results);
      setShowDropdown(results.length > 0);
    } catch (e) {
      if (__DEV__) console.error('places-autocomplete error:', e);
      setPredictions([]);
      setShowDropdown(false);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search on text change
  useEffect(() => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false;
      return;
    }

    // Clear selected place when user types again
    if (selectedPlace) {
      setSelectedPlace(null);
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchPredictions(value);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, fetchPredictions]);

  const handleSelect = useCallback(async (prediction: PlaceResult) => {
    justSelectedRef.current = true;
    setShowDropdown(false);
    setPredictions([]);
    onChangeText(prediction.mainText);
    Keyboard.dismiss();

    setIsFetchingDetails(true);
    try {
      const { data, error } = await invokeWithRetry('places-details', {
        placeId: prediction.placeId,
        sessionToken: sessionTokenRef.current,
      });

      if (error) throw error;

      // Reset session token for next search cycle
      sessionTokenRef.current = generateSessionToken();

      const place: PlaceDetails = {
        name: data.name,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
      };

      setSelectedPlace(place);
      onPlaceSelected(place);
    } catch (e) {
      if (__DEV__) console.error('places-details error:', e);
      // Still pass what we have from the prediction
      onPlaceSelected({
        name: prediction.mainText,
        address: prediction.secondaryText,
        latitude: 0,
        longitude: 0,
      });
    } finally {
      setIsFetchingDetails(false);
    }
  }, [onChangeText, onPlaceSelected]);

  const handleClearPlace = useCallback(() => {
    setSelectedPlace(null);
    onChangeText('');
  }, [onChangeText]);

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) => {
            onChangeText(text);
          }}
          placeholder={placeholder}
          placeholderTextColor="#888780"
          autoCorrect={false}
        />
        {(isSearching || isFetchingDetails) && (
          <ActivityIndicator size="small" color="#c0502b" style={styles.spinner} />
        )}
      </View>

      {showDropdown && predictions.length > 0 && (
        <View style={styles.dropdown}>
          {predictions.map((p, i) => (
            <TouchableOpacity
              key={p.placeId}
              style={[styles.row, i < predictions.length - 1 && styles.rowBorder]}
              onPress={() => handleSelect(p)}
              activeOpacity={0.7}
            >
              <Text style={styles.mainText} numberOfLines={1}>
                {p.mainText}
              </Text>
              {p.secondaryText ? (
                <Text style={styles.secondaryText} numberOfLines={1}>
                  {p.secondaryText}
                </Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {showDropdown && predictions.length === 0 && !isSearching && value.trim().length >= 2 && (
        <View style={styles.dropdown}>
          <View style={styles.emptyRow}>
            <Text style={styles.emptyText}>No results found</Text>
          </View>
        </View>
      )}

      {selectedPlace && selectedPlace.latitude !== 0 && (
        <View style={styles.mapCard}>
          <MapView
            style={styles.map}
            region={{
              latitude: selectedPlace.latitude,
              longitude: selectedPlace.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            pointerEvents="none"
          >
            <Marker
              coordinate={{
                latitude: selectedPlace.latitude,
                longitude: selectedPlace.longitude,
              }}
              title={selectedPlace.name}
            />
          </MapView>
          <View style={styles.mapInfo}>
            <View style={styles.mapTextCol}>
              <Text style={styles.mapName} numberOfLines={1}>{selectedPlace.name}</Text>
              <Text style={styles.mapAddress} numberOfLines={2}>{selectedPlace.address}</Text>
            </View>
            <TouchableOpacity onPress={handleClearPlace} style={styles.clearBtn} activeOpacity={0.7}>
              <Text style={styles.clearText}>clear</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.viewMapBtn}
            activeOpacity={0.85}
            onPress={() => {
              showLocation({
                latitude: selectedPlace.latitude,
                longitude: selectedPlace.longitude,
                title: selectedPlace.name,
                ...(preferred && MAPS_APP[preferred]
                  ? { app: MAPS_APP[preferred] }
                  : {
                      dialogTitle: 'Open in Maps',
                      dialogMessage: 'Choose an app to view this location',
                      cancelText: 'Cancel',
                    }),
              });
            }}
          >
            <Text style={styles.viewMapText}>view on map</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.14)',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1A1916',
  },
  spinner: {
    marginRight: 10,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginTop: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    maxHeight: 240,
    overflow: 'hidden',
    zIndex: 20,
  },
  row: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.08)',
  },
  mainText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1916',
  },
  secondaryText: {
    fontSize: 12,
    color: '#888780',
    marginTop: 2,
  },
  emptyRow: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#888780',
  },
  mapCard: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.1)',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  map: {
    width: '100%',
    height: 150,
  },
  mapInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  mapTextCol: {
    flex: 1,
    marginRight: 8,
  },
  mapName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1916',
  },
  mapAddress: {
    fontSize: 12,
    color: '#888780',
    marginTop: 2,
    lineHeight: 16,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  clearText: {
    fontSize: 12,
    color: '#c0502b',
    fontWeight: '500',
  },
  viewMapBtn: {
    backgroundColor: '#2C2C2A',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 12,
  },
  viewMapText: {
    color: '#FBFAF5',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
