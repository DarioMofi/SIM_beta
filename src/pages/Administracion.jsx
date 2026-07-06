import React from 'react';

const Administracion = () => {
  return (
    <div>
      <h1>Administración</h1>
      <p className="text-muted">Gestión de Roles, Editor de Fichas, Bitácora y Parámetros del Sistema.</p>
      <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Módulo en Construcción</h3>
        <p>Próximamente: Seguridad (Control de Acceso, Auditoría, Trazabilidad).</p>
      </div>
    </div>
  );
};

export default Administracion;
