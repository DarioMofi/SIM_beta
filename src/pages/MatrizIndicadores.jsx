import React from 'react';

const MatrizIndicadores = () => {
  return (
    <div>
      <h1>Matriz de Indicadores</h1>
      <p className="text-muted">Catálogo General, Formulario de Captura, Bandeja de Validación y Resultados.</p>
      <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Módulo en Construcción</h3>
        <p>Próximamente: Interfaz para registro y validación de datos (Resultados, Evidencias, Versiones).</p>
      </div>
    </div>
  );
};

export default MatrizIndicadores;
