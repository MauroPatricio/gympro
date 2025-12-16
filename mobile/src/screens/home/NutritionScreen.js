import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, Button, Text, ActivityIndicator, List } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNutritionPlans } from '../../store/slices/nutritionSlice';

const NutritionScreen = () => {
    const dispatch = useDispatch();
    const { list, loading } = useSelector((state) => state.nutrition);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(fetchNutritionPlans({ userId: user._id }));
    }, [dispatch, user._id]);

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1976d2" />
            </View>
        );
    }

    const renderItem = ({ item }) => (
        <Card style={styles.card}>
            <Card.Content>
                <Title>{item.name}</Title>
                <View style={styles.macrosContainer}>
                    <View style={styles.macroItem}>
                        <Text style={styles.macroValue}>{item.dailyTargets?.calories || 0}</Text>
                        <Text style={styles.macroLabel}>Calories</Text>
                    </View>
                    <View style={styles.macroItem}>
                        <Text style={styles.macroValue}>{item.dailyTargets?.protein || 0}g</Text>
                        <Text style={styles.macroLabel}>Protein</Text>
                    </View>
                    <View style={styles.macroItem}>
                        <Text style={styles.macroValue}>{item.dailyTargets?.carbs || 0}g</Text>
                        <Text style={styles.macroLabel}>Carbs</Text>
                    </View>
                    <View style={styles.macroItem}>
                        <Text style={styles.macroValue}>{item.dailyTargets?.fats || 0}g</Text>
                        <Text style={styles.macroLabel}>Fats</Text>
                    </View>
                </View>

                <Title style={styles.subtitle}>Meals</Title>
                {item.meals?.map((meal, index) => (
                    <List.Item
                        key={index}
                        title={meal.name}
                        description={`${meal.foods?.length || 0} items - ${meal.time || 'Any time'}`}
                        left={props => <List.Icon {...props} icon="food-apple" />}
                    />
                ))}
            </Card.Content>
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
                        <Text>No nutrition plans assigned</Text>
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
    macrosContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 16,
        padding: 8,
        backgroundColor: '#e3f2fd',
        borderRadius: 8,
    },
    macroItem: {
        alignItems: 'center',
    },
    macroValue: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#1976d2',
    },
    macroLabel: {
        fontSize: 12,
        color: '#666',
    },
    subtitle: {
        fontSize: 18,
        marginTop: 8,
        marginBottom: 4,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
    },
});

export default NutritionScreen;
