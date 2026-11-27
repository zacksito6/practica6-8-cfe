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

@WebServlet("/api/alcaldias")
/**
 *
 * @byAlly
 */
public class AlcaldiasServlet extends HttpServlet{
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();

        String sql = "SELECT id_alcaldia, nombre FROM alcaldia ORDER BY nombre ASC";

        try (Connection con = Conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            StringBuilder json = new StringBuilder("[");
            while (rs.next()) {
                json.append("{")
                    .append("\"id_alcaldia\":").append(rs.getInt("id_alcaldia")).append(",")
// "nombre_alcaldia" es la clave que verá JavaScript
// rs.getString("nombre") es la columna real en PostgreSQL
                    .append("\"nombre_alcaldia\":\"").append(rs.getString("nombre")).append("\"")
                    .append("},");
            }
            if (json.length() > 1) {
                json.deleteCharAt(json.length() - 1); // Quita la última coma
            }
            json.append("]");

            out.print(json.toString());

        } catch (Exception e) {
            response.setStatus(500);
            out.print("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }
}
