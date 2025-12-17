import Fontawesome from '@expo/vector-icons/FontAwesome';
import {Tabs} from 'expo-router';

export default function TabsLayout() {
    return (
        <Tabs screenOptions={{tabBarActiveTintColor: "green"}}> 
            <Tabs.Screen
            name='index'
            options={{
                title: 'Home',
                tabBarIcon: ({color})=>(
                    <Fontawesome size={24} name="camera" color={color}/>
                ),
            }}
            />

            <Tabs.Screen
            name='Details'
            options={{
                title: "Photos",
                tabBarIcon: ({color})=>(
                    <Fontawesome size={24} name= "photo" color={color}/>
                )
            }}
            />

        </Tabs>
    )
}