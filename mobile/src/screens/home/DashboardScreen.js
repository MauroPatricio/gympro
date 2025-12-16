import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Paragraph, Button, Avatar } from 'react-native-paper';
import { useSelector } from 'react-redux';

const DashboardScreen = ({ navigation }) => {
    const { user } = useSelector((state) => state.auth);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello,</Text>
                    <Title style={styles.name}>{user?.profile?.firstName || 'Member'}</Title>
                </View>
                <Avatar.Icon size={48} icon="account" />
            </View>

            <Card style={styles.card}>
                <Card.Content>
                    <Title>Next Workout</Title>
                    <Paragraph>Full Body Strength</Paragraph>
                    <Text style={styles.timeInfo}>Today, 18:00</Text>
                </Card.Content>
                <Card.Actions>
                    <Button mode="contained" compact>View</Button>
                </Card.Actions>
            </Card>

            <View style={styles.statsContainer}>
                <Card style={styles.statCard}>
                    <Card.Content>
                        <Title>12</Title>
                        <Paragraph>Workouts</Paragraph>
                    </Card.Content>
                </Card>
                <Card style={styles.statCard}>
                    <Card.Content>
                        <Title>8450</Title>
                        <Paragraph>Calories</Paragraph>
                    </Card.Content>
                </Card>
            </View>

            <Card style={styles.actionCard} onPress={() => navigation.navigate('CheckIn')}>
                <Card.Title
                    title="Quick Check-In"
                    subtitle="Scan QR Code"
                    left={(props) => <Avatar.Icon {...props} icon="qrcode" />}
                />
            </Card>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#fff',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    greeting: {
        fontSize: 16,
        color: '#666',
    },
    name: {
        marginTop: 4,
        fontSize: 24,
        fontWeight: 'bold',
    },
    card: {
        margin: 16,
        elevation: 2,
        marginTop: 24,
    },
    timeInfo: {
        marginTop: 8,
        color: '#1976d2',
        fontWeight: '500',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 12,
    },
    statCard: {
        flex: 1,
        margin: 4,
        elevation: 2,
    },
    actionCard: {
        margin: 16,
        elevation: 2,
    },
});

export default DashboardScreen;
