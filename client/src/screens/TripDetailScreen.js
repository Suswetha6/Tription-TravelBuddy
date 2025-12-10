import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, Modal, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../theme';
import { updateTrip, deleteTrip } from '../services/api';

const TripDetailScreen = ({ route, navigation }) => {
    const { trip } = route.params;
    const [currentTrip, setCurrentTrip] = useState(trip);

    // Expense State
    const [expenseModalVisible, setExpenseModalVisible] = useState(false);
    const [expenseTitle, setExpenseTitle] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [expenseCategory, setExpenseCategory] = useState('');
    const [expenseCurrency, setExpenseCurrency] = useState('INR');

    // Currency State
    const [targetCurrency, setTargetCurrency] = useState('');
    const [conversionRate, setConversionRate] = useState(null);
    const [convertedTotal, setConvertedTotal] = useState(null);

    // Activity State
    const [plannerModalVisible, setPlannerModalVisible] = useState(false);
    const [activityModalVisible, setActivityModalVisible] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [activityTime, setActivityTime] = useState('');
    const [activityDescription, setActivityDescription] = useState('');
    const [expandedDay, setExpandedDay] = useState(null);

    const handleConvertCurrency = async () => {
        if (!targetCurrency) {
            Alert.alert('Error', 'Please enter a currency code (e.g., EUR)');
            return;
        }

        try {
            const response = await fetch(`https://api.exchangerate-api.com/v4/latest/USD`);
            const data = await response.json();
            const rate = data.rates[targetCurrency.toUpperCase()];

            if (rate) {
                setConversionRate(rate);
                const total = calculateTotalExpenses();
                setConvertedTotal(total * rate);
            } else {
                Alert.alert('Error', 'Currency not found');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch exchange rates');
        }
    };

    const handleDeleteTrip = () => {
        if (Platform.OS === 'web') {
            if (window.confirm("Are you sure you want to delete this trip?")) {
                deleteTrip(currentTrip.id)
                    .then(() => navigation.navigate('Home'))
                    .catch(() => window.alert('Failed to delete trip'));
            }
        } else {
            Alert.alert(
                "Delete Trip",
                "Are you sure you want to delete this trip?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => {
                            try {
                                await deleteTrip(currentTrip.id);
                                navigation.navigate('Home');
                            } catch (error) {
                                Alert.alert('Error', 'Failed to delete trip');
                            }
                        }
                    }
                ]
            );
        }
    };

    const handleAddExpense = async () => {
        if (!expenseTitle || !expenseAmount || !expenseCategory) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        let finalAmount = parseFloat(expenseAmount);
        const currency = expenseCurrency.toUpperCase();

        // Simple conversion if not INR (assuming base USD for API, but we want INR total)
        // For MVP, we will just store the original currency and amount.
        // But to keep the "Total" valid, we should ideally convert to INR.
        // Let's try to fetch the rate if it's not INR.
        if (currency !== 'INR') {
            try {
                const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${currency}`);
                const data = await response.json();
                const rateToINR = data.rates['INR'];
                if (rateToINR) {
                    finalAmount = finalAmount * rateToINR;
                }
            } catch (e) {
                console.log("Failed to convert, using raw amount");
            }
        }

        const newExpense = {
            title: expenseTitle,
            amount: finalAmount, // Store in INR for consistency in total
            originalAmount: parseFloat(expenseAmount),
            currency: currency,
            category: expenseCategory,
        };

        const updatedTrip = {
            ...currentTrip,
            expenses: [...(currentTrip.expenses || []), newExpense],
        };

        try {
            await updateTrip(currentTrip.id, updatedTrip);
            setCurrentTrip(updatedTrip);
            setExpenseModalVisible(false);
            setExpenseTitle('');
            setExpenseAmount('');
            setExpenseCategory('');
            setExpenseCurrency('INR');

            // Update conversion if active
            if (conversionRate) {
                const newTotal = (currentTrip.expenses || []).reduce((total, expense) => total + expense.amount, 0) + newExpense.amount;
                setConvertedTotal(newTotal * conversionRate);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to add expense');
        }
    };

    const handleAddActivity = async () => {
        if (!activityTime || !activityDescription) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        const newActivity = {
            time: activityTime,
            description: activityDescription,
        };

        let updatedItinerary = [...(currentTrip.itinerary || [])];
        const dayIndex = updatedItinerary.findIndex(day => day.date === selectedDate);

        if (dayIndex >= 0) {
            updatedItinerary[dayIndex].activities.push(newActivity);
            updatedItinerary[dayIndex].activities.sort((a, b) => a.time.localeCompare(b.time));
        } else {
            updatedItinerary.push({
                date: selectedDate,
                activities: [newActivity]
            });
        }

        const updatedTrip = {
            ...currentTrip,
            itinerary: updatedItinerary,
        };

        try {
            await updateTrip(currentTrip.id, updatedTrip);
            setCurrentTrip(updatedTrip);
            setActivityModalVisible(false);
            setActivityTime('');
            setActivityDescription('');
        } catch (error) {
            Alert.alert('Error', 'Failed to add activity');
        }
    };

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            base64: true,
        });

        if (!result.canceled) {
            const newImage = result.assets[0].base64;
            const updatedTrip = {
                ...currentTrip,
                images: [...(currentTrip.images || []), newImage],
            };

            try {
                await updateTrip(currentTrip.id, updatedTrip);
                setCurrentTrip(updatedTrip);
            } catch (error) {
                Alert.alert('Error', 'Failed to add image');
            }
        }
    };

    const calculateTotalExpenses = () => {
        return (currentTrip.expenses || []).reduce((total, expense) => total + expense.amount, 0);
    };

    const getDatesInRange = (startDate, endDate) => {
        const date = new Date(startDate);
        const end = new Date(endDate);
        const dates = [];

        while (date <= end) {
            dates.push(new Date(date).toISOString().split('T')[0]);
            date.setDate(date.getDate() + 1);
        }
        return dates;
    };

    const tripDates = getDatesInRange(currentTrip.start_date, currentTrip.end_date);

    const getActivitiesForDate = (date) => {
        const day = (currentTrip.itinerary || []).find(d => d.date === date);
        return day ? day.activities : [];
    };

    const toggleDay = (date) => {
        setExpandedDay(expandedDay === date ? null : date);
    };

    return (
        <View style={styles.container}>
            <View style={styles.navHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>{'< Back'}</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.header}>{currentTrip.name}</Text>
                <Text style={[styles.date, { fontWeight: "bold" }]}>{currentTrip.start_date} to {currentTrip.end_date}</Text>

                {/* Daily Planner Button */}
                <TouchableOpacity style={styles.plannerButton} onPress={() => setPlannerModalVisible(true)}>
                    <Text style={styles.plannerButtonText}>Open Daily Planner</Text>
                </TouchableOpacity>

                {/* Expenses Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Expenses (Total: ₹{calculateTotalExpenses().toFixed(2)})</Text>

                    {/* Currency Converter */}
                    <View style={styles.currencyContainer}>
                        <TextInput
                            style={styles.currencyInput}
                            placeholder="CUR (e.g. EUR)"
                            value={targetCurrency}
                            onChangeText={setTargetCurrency}
                            autoCapitalize="characters"
                            maxLength={3}
                        />
                        <TouchableOpacity style={styles.convertButton} onPress={handleConvertCurrency}>
                            <Text style={styles.convertButtonText}>Convert</Text>
                        </TouchableOpacity>
                    </View>
                    {convertedTotal !== null && (
                        <Text style={styles.convertedText}>
                            ≈ {convertedTotal.toFixed(2)} {targetCurrency.toUpperCase()}
                        </Text>
                    )}

                    {(currentTrip.expenses || []).map((expense, index) => (
                        <View key={index} style={styles.expenseItem}>
                            <View>
                                <Text style={styles.expenseText}>{expense.title}</Text>
                                <Text style={styles.expenseCategory}>{expense.category}</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={styles.expenseText}>
                                    {expense.currency && expense.currency !== 'INR'
                                        ? `${expense.originalAmount} ${expense.currency}`
                                        : `₹${expense.amount.toFixed(2)}`}
                                </Text>
                                {expense.currency && expense.currency !== 'INR' && (
                                    <Text style={styles.expenseCategory}>(≈ ₹{expense.amount.toFixed(2)})</Text>
                                )}
                            </View>
                        </View>
                    ))}
                    <TouchableOpacity style={styles.addButton} onPress={() => setExpenseModalVisible(true)}>
                        <Text style={styles.addButtonText}>Add Expense</Text>
                    </TouchableOpacity>
                </View>

                {/* Gallery Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Gallery</Text>
                    <View style={styles.imageGrid}>
                        {(currentTrip.images || []).map((img, index) => (
                            <Image
                                key={index}
                                source={{ uri: `data:image/jpeg;base64,${img}` }}
                                style={styles.image}
                            />
                        ))}
                    </View>
                    <TouchableOpacity style={styles.addButton} onPress={handlePickImage}>
                        <Text style={styles.addButtonText}>Add Image</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={handleDeleteTrip}>
                    <Text style={styles.buttonText}>Delete Trip</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Daily Planner Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={plannerModalVisible}
                onRequestClose={() => setPlannerModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={[styles.modalContent, styles.plannerModalContent]}>
                        <View style={styles.modalHeaderRow}>
                            <Text style={styles.modalHeader}>Daily Planner</Text>
                            <TouchableOpacity onPress={() => setPlannerModalVisible(false)}>
                                <Text style={styles.closeButtonText}>X</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.plannerScrollView}>
                            {tripDates.map((date) => {
                                const activities = getActivitiesForDate(date);
                                const isExpanded = expandedDay === date;

                                return (
                                    <View key={date} style={styles.dayContainer}>
                                        <TouchableOpacity
                                            style={styles.dayHeader}
                                            onPress={() => toggleDay(date)}
                                        >
                                            <Text style={styles.dayTitle}>{date} ({activities.length})</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Text style={styles.expandIcon}>{isExpanded ? '-' : '+'}</Text>
                                                {isExpanded && (
                                                    <TouchableOpacity
                                                        style={styles.addActivityButton}
                                                        onPress={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedDate(date);
                                                            setActivityModalVisible(true);
                                                        }}
                                                    >
                                                        <Text style={styles.addActivityButtonText}>+</Text>
                                                    </TouchableOpacity>
                                                )}
                                            </View>
                                        </TouchableOpacity>

                                        {isExpanded && (
                                            <View>
                                                {activities.map((activity, index) => (
                                                    <View key={index} style={styles.activityItem}>
                                                        <Text style={styles.activityTime}>{activity.time}</Text>
                                                        <Text style={styles.activityDescription}>{activity.description}</Text>
                                                    </View>
                                                ))}
                                                {activities.length === 0 && (
                                                    <Text style={styles.emptyText}>No activities planned.</Text>
                                                )}
                                            </View>
                                        )}
                                    </View>
                                );
                            })}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Expense Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={expenseModalVisible}
                onRequestClose={() => setExpenseModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalHeader}>New Expense</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Title (e.g. Lunch)"
                            value={expenseTitle}
                            onChangeText={setExpenseTitle}
                        />
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TextInput
                                style={[styles.input, { flex: 2 }]}
                                placeholder="Amount"
                                value={expenseAmount}
                                onChangeText={setExpenseAmount}
                                keyboardType="numeric"
                            />
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="INR"
                                value={expenseCurrency}
                                onChangeText={setExpenseCurrency}
                                autoCapitalize="characters"
                            />
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Category (e.g. Food, Transport)"
                            value={expenseCategory}
                            onChangeText={setExpenseCategory}
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setExpenseModalVisible(false)}>
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.button} onPress={handleAddExpense}>
                                <Text style={styles.buttonText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Activity Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={activityModalVisible}
                onRequestClose={() => setActivityModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalHeader}>New Activity</Text>
                        <Text style={styles.modalSubHeader}>For {selectedDate}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Time (e.g. 10:00 AM)"
                            value={activityTime}
                            onChangeText={setActivityTime}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Description (e.g. Visit Museum)"
                            value={activityDescription}
                            onChangeText={setActivityDescription}
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setActivityModalVisible(false)}>
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.button} onPress={handleAddActivity}>
                                <Text style={styles.buttonText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.yellow,
    },
    navHeader: {
        paddingTop: 50, // Adjust for status bar
        paddingHorizontal: theme.spacing(3),
        paddingBottom: theme.spacing(1),
    },
    backButton: {
        padding: theme.spacing(1),
    },
    backButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
    },
    scrollContent: {
        padding: theme.spacing(3),
    },
    header: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 20,
        color: theme.colors.black,
        marginBottom: theme.spacing(1),
        textAlign: 'center',
        marginTop: theme.spacing(2),
    },
    date: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
        textAlign: 'center',
        marginBottom: theme.spacing(4),
    },
    plannerButton: {
        backgroundColor: theme.colors.cream,
        padding: theme.spacing(2),
        borderRadius: theme.border.radius,
        borderWidth: theme.border.width,
        borderColor: theme.border.color,
        marginBottom: theme.spacing(4),
        alignItems: 'center',
    },
    plannerButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
    },
    section: {
        marginBottom: theme.spacing(4),
        backgroundColor: theme.colors.cream,
        padding: theme.spacing(2),
        borderRadius: theme.border.radius,
        borderWidth: theme.border.width,
        borderColor: theme.border.color,
    },
    sectionTitle: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 14,
        color: theme.colors.black,
        marginBottom: theme.spacing(2),
    },
    expenseItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing(1),
        paddingBottom: theme.spacing(1),
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    expenseText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: theme.colors.black,
    },
    expenseCategory: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 8,
        color: '#666',
        marginTop: 2,
    },
    currencyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing(2),
        gap: theme.spacing(1),
    },
    currencyInput: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: theme.border.color,
        borderRadius: theme.border.radius,
        padding: theme.spacing(1),
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        width: 100,
    },
    convertButton: {
        backgroundColor: theme.colors.black,
        padding: theme.spacing(1),
        borderRadius: theme.border.radius,
    },
    convertButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: theme.colors.yellow,
    },
    convertedText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: theme.colors.black,
        marginBottom: theme.spacing(2),
        fontStyle: 'italic',
    },
    imageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing(1),
        marginBottom: theme.spacing(2),
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: theme.border.radius,
        borderWidth: 1,
        borderColor: theme.border.color,
    },
    addButton: {
        backgroundColor: theme.colors.black,
        padding: theme.spacing(1.5),
        borderRadius: theme.border.radius,
        alignItems: 'center',
        marginTop: theme.spacing(1),
    },
    addButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: theme.colors.yellow,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        width: '80%',
        backgroundColor: theme.colors.cream,
        padding: theme.spacing(3),
        borderRadius: theme.border.radius,
        borderWidth: theme.border.width,
        borderColor: theme.border.color,
    },
    plannerModalContent: {
        height: '80%',
    },
    modalHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(2),
    },
    closeButtonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 16,
        color: theme.colors.black,
    },
    modalHeader: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 16,
        textAlign: 'center',
    },
    modalSubHeader: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        marginBottom: theme.spacing(3),
        textAlign: 'center',
        color: '#666',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: theme.border.color,
        borderRadius: theme.border.radius,
        padding: theme.spacing(1.5),
        marginBottom: theme.spacing(2),
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: theme.spacing(2),
    },
    button: {
        backgroundColor: theme.colors.black,
        padding: theme.spacing(1.5),
        borderRadius: theme.border.radius,
        width: '45%',
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: '#ff4444',
        width: '100%',
        marginTop: theme.spacing(4),
    },
    cancelButton: {
        backgroundColor: '#666',
    },
    buttonText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: '#fff',
    },
    // Daily Planner Styles
    plannerScrollView: {
        flex: 1,
    },
    dayContainer: {
        marginBottom: theme.spacing(2),
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        paddingBottom: theme.spacing(1),
    },
    dayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(1),
    },
    dayTitle: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
    },
    addActivityButton: {
        backgroundColor: theme.colors.black,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addActivityButtonText: {
        color: theme.colors.yellow,
        fontSize: 14,
        fontFamily: 'PressStart2P-Regular',
        lineHeight: 14,
    },
    expandIcon: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 12,
        color: theme.colors.black,
        marginRight: theme.spacing(1),
    },
    activityItem: {
        flexDirection: 'row',
        marginBottom: theme.spacing(0.5),
        paddingLeft: theme.spacing(1),
    },
    activityTime: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: '#666',
        width: 80,
    },
    activityDescription: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 10,
        color: theme.colors.black,
        flex: 1,
    },
    emptyText: {
        fontFamily: 'PressStart2P-Regular',
        fontSize: 8,
        color: '#999',
        fontStyle: 'italic',
        paddingLeft: theme.spacing(1),
    },
});

export default TripDetailScreen;
