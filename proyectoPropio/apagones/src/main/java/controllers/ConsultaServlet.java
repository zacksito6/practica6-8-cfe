package controllers;

import config.Conexion;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
/**
 *
 * @Silva Anaya Ariana 
 * Alias de todo el proyecto: byAlly
 */
@WebServlet("/api/consulta")
public class ConsultaServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();

        String busqueda = request.getParameter("q");

        if (busqueda == null || busqueda.trim().isEmpty()) {
            out.print("[]");
            return;
        }

        busqueda = busqueda.trim();

        // SQL adaptada a la estructura de tu base de datos
        String sql = "SELECT " +
                     "   c.nombre_colonia AS colonia, " +
                     "   a.nombre AS alcaldia, " +
                     "   COALESCE(r.id_reporte, 0) AS id_reporte, " +
                     "   COALESCE(r.folio_institucional, 'S/F') AS folio, " +
                     "   COALESCE(r.estatus, 'normal') AS estatus, " +
                     "   COALESCE(r.descripcion, 'Operación estable') AS motivo, " +
                     "   TO_CHAR(COALESCE(r.fecha_hora, NOW()), 'DD/MM/YYYY HH24:MI') AS fecha_analisis " +
                     "FROM colonia c " +
                     "JOIN alcaldia a ON c.id_alcaldia = a.id_alcaldia " +
                     "LEFT JOIN reporte r ON LOWER(r.colonia) = LOWER(c.nombre_colonia) " +
                     "                    AND LOWER(r.alcaldia) = LOWER(a.nombre) " +
                     "                    AND r.estatus != 'cerrado' " +
                     "WHERE LOWER(c.nombre_colonia) = LOWER(?) " +
                     "   OR LOWER(a.nombre) = LOWER(?) " +
                     "   OR CAST(a.id_alcaldia AS TEXT) = ? " +
                     "   OR r.folio_institucional = ? " +
                     "ORDER BY r.fecha_hora DESC NULLS LAST " +
                     "LIMIT 1";

        try (Connection con = Conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {

            // Asignamos el parámetro recibido en los 4 lugares del WHERE
            ps.setString(1, busqueda);
            ps.setString(2, busqueda);
            ps.setString(3, busqueda);
            ps.setString(4, busqueda);

            try (ResultSet rs = ps.executeQuery()) {
                StringBuilder json = new StringBuilder("[");
                
                while (rs.next()) {
                    json.append("{")
                        .append("\"id\":").append(rs.getInt("id_reporte")).append(",")
                        .append("\"folio\":\"").append(rs.getString("folio")).append("\",")
                        .append("\"colonia\":\"").append(rs.getString("colonia")).append("\",")
                        .append("\"alcaldia\":\"").append(rs.getString("alcaldia")).append("\",")
                        .append("\"estatus\":\"").append(rs.getString("estatus")).append("\",")
                        .append("\"motivo\":\"").append(rs.getString("motivo")).append("\",")
                        .append("\"fecha_analisis\":\"").append(rs.getString("fecha_analisis")).append("\"")
                        .append("},");
                }

                if (json.length() > 1) {
                    json.deleteCharAt(json.length() - 1);
                }
                json.append("]");

                out.print(json.toString());
            }

        } catch (Exception e) {
            response.setStatus(500);
            out.print("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }
}