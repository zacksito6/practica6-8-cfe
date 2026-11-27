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
@WebServlet("/api/estadisticas")
public class EstadisticasServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();

        // Días a filtrar (7, 30 o 90 días)
        String diasParam = request.getParameter("dias");
        int dias = (diasParam != null && !diasParam.isEmpty()) ? Integer.parseInt(diasParam) : 30;

        try (Connection con = Conexion.getConexion()) {

            // 1. Reportes por día
            String sqlDias = "SELECT TO_CHAR(fecha_hora, 'DD/MM') AS fecha, COUNT(*) AS total " +
                             "FROM reporte WHERE fecha_hora >= NOW() - (? || ' days')::INTERVAL " +
                             "GROUP BY TO_CHAR(fecha_hora, 'DD/MM'), DATE(fecha_hora) " +
                             "ORDER BY DATE(fecha_hora) ASC";
            
            StringBuilder jsonDias = new StringBuilder("[");
            try (PreparedStatement ps = con.prepareStatement(sqlDias)) {
                ps.setInt(1, dias);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        jsonDias.append("{\"fecha\":\"").append(rs.getString("fecha"))
                                .append("\",\"total\":").append(rs.getInt("total")).append("},");
                    }
                    if (jsonDias.length() > 1) jsonDias.deleteCharAt(jsonDias.length() - 1);
                }
            }
            jsonDias.append("]");

            // 2. Causas de los reportes (tipo_falla)
            String sqlCausas = "SELECT tipo_falla, COUNT(*) AS total FROM reporte GROUP BY tipo_falla";
            StringBuilder jsonCausas = new StringBuilder("[");
            try (PreparedStatement ps = con.prepareStatement(sqlCausas);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    jsonCausas.append("{\"causa\":\"").append(rs.getString("tipo_falla"))
                              .append("\",\"total\":").append(rs.getInt("total")).append("},");
                }
                if (jsonCausas.length() > 1) jsonCausas.deleteCharAt(jsonCausas.length() - 1);
            }
            jsonCausas.append("]");

            // 3. Reportes por alcaldía (Top 8)
            String sqlAlcaldias = "SELECT alcaldia, COUNT(*) AS total FROM reporte WHERE estatus != 'cerrado' " +
                                  "GROUP BY alcaldia ORDER BY total DESC LIMIT 8";
            StringBuilder jsonAlcaldias = new StringBuilder("[");
            try (PreparedStatement ps = con.prepareStatement(sqlAlcaldias);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    jsonAlcaldias.append("{\"alcaldia\":\"").append(rs.getString("alcaldia"))
                                 .append("\",\"total\":").append(rs.getInt("total")).append("},");
                }
                if (jsonAlcaldias.length() > 1) jsonAlcaldias.deleteCharAt(jsonAlcaldias.length() - 1);
            }
            jsonAlcaldias.append("]");

            // 4. Ranking completo de Alcaldías (Para la tabla)
            String sqlRanking = "SELECT a.nombre AS alcaldia, " +
                                "COUNT(CASE WHEN r.estatus = 'riesgo' THEN 1 END) AS en_riesgo, " +
                                "COUNT(CASE WHEN r.estatus IN ('registrado','asignado','en_proceso') THEN 1 END) AS activos " +
                                "FROM alcaldia a " +
                                "LEFT JOIN reporte r ON LOWER(r.alcaldia) = LOWER(a.nombre) " +
                                "GROUP BY a.nombre ORDER BY activos DESC, en_riesgo DESC";
            
            StringBuilder jsonRanking = new StringBuilder("[");
            try (PreparedStatement ps = con.prepareStatement(sqlRanking);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    jsonRanking.append("{\"alcaldia\":\"").append(rs.getString("alcaldia")).append("\",")
                               .append("\"riesgo\":").append(rs.getInt("en_riesgo")).append(",")
                               .append("\"activos\":").append(rs.getInt("activos")).append("},");
                }
                if (jsonRanking.length() > 1) jsonRanking.deleteCharAt(jsonRanking.length() - 1);
            }
            jsonRanking.append("]");

            // JSON Consolidado
            out.print("{" +
                "\"porDia\":" + jsonDias.toString() + "," +
                "\"causas\":" + jsonCausas.toString() + "," +
                "\"porAlcaldia\":" + jsonAlcaldias.toString() + "," +
                "\"ranking\":" + jsonRanking.toString() +
            "}");

        } catch (Exception e) {
            response.setStatus(500);
            out.print("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }
}
