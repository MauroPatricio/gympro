import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, List, Button, Divider } from 'react-native-paper';

const WorkoutDetailScreen = ({ route, navigation }) => {
    const { workout } = route.params;

    return (
        <ScrollView style={styles.container}>
            <Card style={styles.headerCard}>
                <Card.Content>
                    <Title>{workout.name}</Title>
                    <Paragraph>{workout.description}</Paragraph>
                </Card.Content>
            </Card>

            <Title style={styles.sectionTitle}>Exercises</Title>

            {workout.exercises?.map((item, index) => (
                <Card key={index} style={styles.exerciseCard}>
                    <Card.Title
                        title={item.exerciseId?.name || 'Unknown Exercise'}
                        subtitle={`${item.sets} sets x ${item.reps} reps`}
                        left={(props) => <List.Icon {...props} icon="dumbbell" />}
                    />
                    <Card.Content>
                        {item.instructions && <Paragraph>{item.instructions}</Paragraph>}
                    </Card.Content>
                </Card>
            ))}

            <View style={styles.actionContainer}>
                <Button
                    mode="contained"
                    onPress={() => console.log('Start Workout')}
                    style={styles.startButton}
                >
                    Start Workout Now
                </Button>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    headerCard: {
        margin: 16,
        elevation: 4,
    },
    sectionTitle: {
        marginLeft: 16,
        marginBottom: 8,
        fontSize: 18,
        fontWeight: 'bold',
    },
    exerciseCard: {
        marginHorizontal: 16,
        marginBottom: 12,
        elevation: 2,
    },
    actionContainer: {
        padding: 16,
        marginBottom: 16,
    },
    startButton: {
        paddingVertical: 8,
    },
});

export default WorkoutDetailScreen;
