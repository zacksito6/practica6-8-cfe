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

@WebServlet("/api/login")
public class LoginServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();

        String rpe = request.getParameter("rpe");

        if (rpe == null || rpe.trim().isEmpty()) {
            out.print("{\"status\":\"error\"}");
            return;
        }

        String sql = "SELECT codigo_cuadrilla FROM cuadrilla WHERE UPPER(TRIM(codigo_cuadrilla)) = UPPER(?)";

        try (Connection con = Conexion.getConexion();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, rpe.trim());

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    out.print("{\"status\":\"ok\",\"codigo\":\"" + rs.getString("codigo_cuadrilla") + "\"}");
                } else {
                    out.print("{\"status\":\"error\"}");
                }
            }

        } catch (Exception e) {
            response.setStatus(500);
            out.print("{\"status\":\"error\",\"mensaje\":\"" + e.getMessage() + "\"}");
        }
    }
}