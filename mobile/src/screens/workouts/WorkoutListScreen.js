import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, Button, Text, ActivityIndicator } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWorkouts } from '../../store/slices/workoutsSlice';

const WorkoutListScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { list, loading } = useSelector((state) => state.workouts);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        // Determine the userId to fetch (current user)
        // In a real app, the API would infer from token, but we might pass params
        dispatch(fetchWorkouts({ userId: user._id }));
    }, [dispatch, user._id]);

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1976d2" />
            </View>
        );
    }

    const renderItem = ({ item }) => (
        <Card style={styles.card} onPress={() => navigation.navigate('WorkoutDetail', { workout: item })}>
            <Card.Content>
                <Title>{item.name}</Title>
                <Paragraph>{item.description}</Paragraph>
                <View style={styles.metaContainer}>
                    <Text style={styles.metaText}>{item.exercises?.length || 0} Exercises</Text>
                    <Text style={styles.metaText}>{item.status}</Text>
                </View>
            </Card.Content>
            <Card.Actions>
                <Button>Start</Button>
            </Card.Actions>
        </Card>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={list}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text>No workouts found</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    card: {
        marginBottom: 16,
        elevation: 2,
    },
    metaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    metaText: {
        color: '#666',
        fontSize: 12,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
    },
});

export default WorkoutListScreen;
