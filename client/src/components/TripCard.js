import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme';

const TripCard = ({ title, startDate, endDate, expenses = [], onPress, onDelete }) => {
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

    return (
        <TouchableOpacity onPress={onPress} style={styles.card}>
            <View style={styles.leftContainer}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.expenses}>₹{totalExpenses.toFixed(2)}</Text>
            </View>
            <View style={styles.rightContainer}>
                <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
                    <Text style={styles.deleteText}>X</Text>
                </TouchableOpacity>
                <Text style={styles.date}>{startDate}</Text>
                <Text style={styles.date}>{endDate}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.cream,
        borderColor: theme.border.color,
        borderWidth: theme.border.width,
        borderRadius: theme.border.radius,
        padding: theme.spacing(2),
        marginBottom: theme.spacing(2),
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    leftContainer: {
        flex: 1,
        paddingRight: theme.spacing(1),
    },
    rightContainer: {
        alignItems: 'flex-end',
    },
    title: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 20, // Increased size
        color: theme.colors.black,
        lineHeight: 24,
    },
    date: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: '#666',
        marginBottom: 4,
    },
    expenses: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        fontWeight: 'bold',
        color: theme.colors.black,
        marginTop: theme.spacing(1),
    },
    deleteButton: {
        marginBottom: theme.spacing(1),
        padding: 4,
    },
    deleteText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: '#ff4444',
    },
});

export default TripCard;
