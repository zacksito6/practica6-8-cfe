package config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexion {
    private static final String URL = "jdbc:postgresql://localhost:5432/cfe";
    private static final String USER = "postgres";
    private static final String PASSWORD = "postgres"; // ESTA ES MI CONTRASEÑA DE POSTGRES ALLY

    public static Connection getConexion() {
        Connection con = null;
        try {
            Class.forName("org.postgresql.Driver");
            con = DriverManager.getConnection(URL, USER, PASSWORD);
        } catch (ClassNotFoundException e) {
            System.err.println("Error: Driver JDBC no encontrado. " + e.getMessage());
        } catch (SQLException e) {
            System.err.println("Error de conexión a PostgreSQL: " + e.getMessage());
        }
        return con;
    }

    // Ejecuta este archivo para probar antes de iniciar el servidor web
    public static void main(String[] args) {
        Connection testCon = getConexion();
        if (testCon != null) {
            System.out.println("✅ Conexión exitosa a PostgreSQL.");
            try {
                testCon.close();
            } catch (SQLException e) {
                e.printStackTrace();
            }
        } else {
            System.err.println("❌ Error al conectar a PostgreSQL.");
        }
    }
}