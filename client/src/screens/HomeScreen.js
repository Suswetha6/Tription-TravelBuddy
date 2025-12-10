import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { theme } from '../theme';
import TripCard from '../components/TripCard';
import { getTrips, deleteTrip } from '../services/api';

const HomeScreen = ({ navigation }) => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const isFocused = useIsFocused();

    const fetchTrips = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getTrips();
            setTrips(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isFocused) {
            fetchTrips();
        }
    }, [isFocused, fetchTrips]);

    if (loading && trips.length === 0) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={theme.colors.black} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>My Trips</Text>
            <FlatList
                data={trips}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <TripCard
                        title={item.name}
                        startDate={item.start_date}
                        endDate={item.end_date}
                        expenses={item.expenses}
                        onPress={() => navigation.navigate('TripDetail', { trip: item })}
                        onDelete={() => {
                            // Simple confirmation before deleting
                            if (Platform.OS === 'web') {
                                if (window.confirm("Delete this trip?")) {
                                    deleteTrip(item.id).then(fetchTrips);
                                }
                            } else {
                                Alert.alert("Delete Trip", "Are you sure?", [
                                    { text: "Cancel" },
                                    { text: "Delete", onPress: () => deleteTrip(item.id).then(fetchTrips) }
                                ]);
                            }
                        }}
                    />
                )}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No trips yet. Add one!</Text>
                }
            />
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddTrip')}
            >
                <Text style={styles.addButtonText}>Add Trip</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.yellow,
        padding: theme.spacing(2),
        paddingTop: theme.spacing(6), // Adjust for status bar
    },
    header: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 24,
        color: theme.colors.black,
        marginBottom: theme.spacing(3),
        textAlign: 'center',
    },
    list: {
        paddingBottom: theme.spacing(10),
    },
    addButton: {
        position: 'absolute',
        bottom: theme.spacing(4),
        right: theme.spacing(4),
        backgroundColor: theme.colors.cream,
        borderColor: theme.border.color,
        borderWidth: theme.border.width,
        borderRadius: theme.border.radius,
        padding: theme.spacing(2),
    },
    addButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 14,
        color: theme.colors.black,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
        textAlign: 'center',
        marginTop: theme.spacing(4),
    },
});

export default HomeScreen;
