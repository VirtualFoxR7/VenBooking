// Resumen: Componente TestButton actualizado para consultar la ruta /test-db del backend mediante Axios, con registros detallados en consola antes de enviar y al recibir la respuesta.
import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import api from '../services/axios';
import { styles } from '../constants/global-styles';

export default function TestButton() {
    const probarConexion = async () => {
        console.log('[Frontend] Enviando petición de prueba de conexión a /test-db...');
        try {
            const respuesta = await api.get('/test-db');
            console.log('[Frontend] Respuesta recibida del servidor:', respuesta.data);
        } catch (error) {
            console.error('[Frontend] Fallo al conectar con el backend:', error);
        }
    };

    return (
        <TouchableOpacity style={styles.boton} onPress={probarConexion}>
            <Text style={styles.texto}>Testear Conexión</Text>
        </TouchableOpacity>
    );
}