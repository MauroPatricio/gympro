import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, RadioButton, Text, Title, Card, HelperText, Paragraph } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { initiatePayment, resetPayment } from '../../store/slices/paymentsSlice';

const SubscriptionScreen = ({ navigation }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('mpesa');
    const dispatch = useDispatch();
    const { loading, success, error } = useSelector((state) => state.payments);

    // Hardcoded subscription option for demo
    const amount = 1500; // MZN

    React.useEffect(() => {
        if (success) {
            Alert.alert(
                'Success',
                'Payment initiated! Check your phone to complete the transaction.',
                [{ text: 'OK', onPress: () => dispatch(resetPayment()) }]
            );
        }
        if (error) {
            Alert.alert('Error', error, [{ text: 'OK', onPress: () => dispatch(resetPayment()) }]);
        }
    }, [success, error, dispatch]);

    const handlePayment = () => {
        if (!phoneNumber) return;

        dispatch(initiatePayment({
            amount,
            phoneNumber,
            method: paymentMethod,
            type: 'subscription'
        }));
    };

    return (
        <ScrollView style={styles.container}>
            <Title style={styles.header}>Premium Membership</Title>

            <Card style={styles.planCard}>
                <Card.Content>
                    <Title>Monthly Plan</Title>
                    <Paragraph>Access to all gym facilities and classes.</Paragraph>
                    <Title style={styles.price}>{amount} MZN / month</Title>
                </Card.Content>
            </Card>

            <Card style={styles.formCard}>
                <Card.Content>
                    <Title>Payment Details</Title>

                    <TextInput
                        label="M-Pesa/e-Mola Number"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        mode="outlined"
                        keyboardType="phone-pad"
                        placeholder="84xxxxxxx"
                        style={styles.input}
                    />

                    <Text style={styles.label}>Select Payment Method:</Text>
                    <RadioButton.Group onValueChange={setPaymentMethod} value={paymentMethod}>
                        <View style={styles.radioItem}>
                            <RadioButton value="mpesa" />
                            <Text>M-Pesa</Text>
                        </View>
                        <View style={styles.radioItem}>
                            <RadioButton value="emola" />
                            <Text>e-Mola</Text>
                        </View>
                    </RadioButton.Group>

                    <Button
                        mode="contained"
                        onPress={handlePayment}
                        loading={loading}
                        disabled={loading || !phoneNumber}
                        style={styles.button}
                    >
                        Subscribe Now
                    </Button>
                </Card.Content>
            </Card>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f5f5f5',
    },
    header: {
        marginBottom: 16,
        fontSize: 24,
        fontWeight: 'bold',
    },
    planCard: {
        marginBottom: 16,
        elevation: 4,
        backgroundColor: '#1976d2',
    },
    price: {
        marginTop: 8,
        color: 'white',
        fontWeight: 'bold',
    },
    formCard: {
        marginBottom: 16,
        elevation: 2,
    },
    input: {
        marginBottom: 16,
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
    },
    radioItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    button: {
        marginTop: 16,
        paddingVertical: 6,
    },
});

export default SubscriptionScreen;
