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
 * @by Ally
 */
@WebServlet("/api/colonias")
public class ColoniasServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();

        // Consulta que une la colonia con su alcaldía
        String sql = "SELECT c.id_alcaldia, c.nombre_colonia AS colonia, a.nombre AS alcaldia " +
                     "FROM colonia c " +
                     "JOIN alcaldia a ON c.id_alcaldia = a.id_alcaldia " +
                     "ORDER BY a.nombre ASC";

        try (Connection con = Conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            StringBuilder json = new StringBuilder("[");
            while (rs.next()) {
                json.append("{")
                    .append("\"id_Alcaldia\":").append(rs.getInt("id_alcaldia")).append(",") // Corregido: id_alcaldia
                    .append("\"nombre_Colonia\":\"").append(rs.getString("colonia")).append("\",")
                    .append("\"nombre_Alcaldia\":\"").append(rs.getString("alcaldia")).append("\"")
                    .append("},");
            }
            if (json.length() > 1) {
                json.deleteCharAt(json.length() - 1);
            }
            json.append("]");

            out.print(json.toString());

        } catch (Exception e) {
            response.setStatus(500);
            out.print("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }
}