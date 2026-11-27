package controllers;

import config.Conexion;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet(name = "RegistroReporteServlet", urlPatterns = {"/api/reportes/registrar"})
public class RegistroReporteServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");

        String folio = request.getParameter("folio_institucional");
        String origen = request.getParameter("origen_reporte");
        String tipoFalla = request.getParameter("tipo_falla");
        String descripcion = request.getParameter("descripcion");
        String calle = request.getParameter("calle");
        String codigoPostal = request.getParameter("codigo_postal");
        String colonia = request.getParameter("colonia");
        String alcaldia = request.getParameter("alcaldia");
        String idTransStr = request.getParameter("id_transformador");
        String numeroServicio = request.getParameter("numero_servicio");
        String telefono = request.getParameter("telefono_contacto");

        Connection con = null;
        try {
            con = Conexion.getConexion();
            if (con == null) {
                response.setStatus(500);
                response.getWriter().write("{\"error\":\"Sin conexion a la base de datos\"}");
                return;
            }
            con.setAutoCommit(false);

            int nuevoId = 1;
            try (PreparedStatement psId = con.prepareStatement("SELECT COALESCE(MAX(id_reporte), 0) + 1 FROM reporte");
                 ResultSet rs = psId.executeQuery()) {
                if (rs.next()) {
                    nuevoId = rs.getInt(1);
                }
            }

            String sqlRep = "INSERT INTO reporte (id_reporte, folio_institucional, origen_reporte, tipo_falla, descripcion, "
                          + "calle, codigo_postal, colonia, alcaldia, entidad, id_transformador) "
                          + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ciudad de Mexico', ?)";
            try (PreparedStatement psRep = con.prepareStatement(sqlRep)) {
                psRep.setInt(1, nuevoId);
                psRep.setString(2, folio);
                psRep.setString(3, origen);
                psRep.setString(4, tipoFalla);
                psRep.setString(5, descripcion);
                psRep.setString(6, calle);
                psRep.setString(7, (codigoPostal == null || codigoPostal.isEmpty()) ? null : codigoPostal);
                psRep.setString(8, colonia);
                psRep.setString(9, alcaldia);
                if (idTransStr != null && !idTransStr.isEmpty()) {
                    psRep.setInt(10, Integer.parseInt(idTransStr));
                } else {
                    psRep.setNull(10, java.sql.Types.INTEGER);
                }
                psRep.executeUpdate();
            }

            if ("servicio".equals(origen)) {
                String sqlSub = "INSERT INTO reporte_por_servicio (id_reporte, telefono_contacto, medio_reporte, numero_servicio) "
                              + "VALUES (?, ?, 'web', ?)";
                try (PreparedStatement psSub = con.prepareStatement(sqlSub)) {
                    psSub.setInt(1, nuevoId);
                    psSub.setString(2, telefono);
                    psSub.setString(3, numeroServicio);
                    psSub.executeUpdate();
                }
            }

            con.commit();
            response.getWriter().write("{\"ok\":true,\"id_reporte\":" + nuevoId + ",\"folio\":\"" + folio + "\"}");

        } catch (SQLException e) {
            if (con != null) {
                try { con.rollback(); } catch (SQLException ex) {}
            }
            response.setStatus(400);
            response.getWriter().write("{\"ok\":false,\"error\":\"" + e.getMessage().replace("\"", "'") + "\"}");
        } finally {
            if (con != null) {
                try { con.close(); } catch (SQLException e) {}
            }
        }
    }
}
