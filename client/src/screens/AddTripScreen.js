
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { theme } from '../theme';

import { createTrip } from '../services/api';

const AddTripScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleCreateTrip = async () => {
        if (!name || !startDate || !endDate) {
            if (Platform.OS === 'web') {
                window.alert('Please fill in all fields');
            } else {
                Alert.alert('Error', 'Please fill in all fields');
            }
            return;
        }

        try {
            console.log('Sending trip data...');
            await createTrip({
                name,
                start_date: startDate,
                end_date: endDate,
                itinerary: [],
                expenses: [],
                images: []
            });
            console.log('Trip created!');

            if (Platform.OS === 'web') {
                window.alert('Trip created successfully');
                navigation.goBack();
            } else {
                Alert.alert('Success', 'Trip created successfully', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            }
        } catch (error) {
            console.error('Create trip error:', error);
            if (Platform.OS === 'web') {
                window.alert('Failed to create trip');
            } else {
                Alert.alert('Error', 'Failed to create trip');
            }
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>New Trip</Text>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Trip Name</Text>
                <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Summer Vacation"
                    placeholderTextColor="#999"
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
                <TextInput
                    style={styles.input}
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="2023-12-01"
                    placeholderTextColor="#999"
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>End Date (YYYY-MM-DD)</Text>
                <TextInput
                    style={styles.input}
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="2023-12-10"
                    placeholderTextColor="#999"
                />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleCreateTrip}>
                <Text style={styles.buttonText}>Create Trip</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.yellow,
        padding: theme.spacing(3),
    },
    header: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 20,
        color: theme.colors.black,
        marginBottom: theme.spacing(4),
        textAlign: 'center',
        marginTop: theme.spacing(2),
    },
    formGroup: {
        marginBottom: theme.spacing(3),
    },
    label: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
        marginBottom: theme.spacing(1),
    },
    input: {
        backgroundColor: theme.colors.cream,
        borderColor: theme.border.color,
        borderWidth: theme.border.width,
        borderRadius: theme.border.radius,
        padding: theme.spacing(2),
        fontFamily: 'PressStart2P-Regular', // Optional: might be hard to read for input
        fontSize: 12,
        color: theme.colors.black,
    },
    button: {
        backgroundColor: theme.colors.black,
        padding: theme.spacing(2),
        borderRadius: theme.border.radius,
        alignItems: 'center',
        marginTop: theme.spacing(2),
    },
    buttonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 14,
        color: theme.colors.yellow,
    },
});

export default AddTripScreen;
