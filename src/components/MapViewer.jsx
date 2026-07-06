import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, ZoomControl, LayersControl, useMap } from 'react-leaflet';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapViewer.css';

// Helper component to listen to basemap changes from Leaflet controls
const MapEvents = ({ setActiveBaseLayer }) => {
  const map = useMap();
  useEffect(() => {
    const handleBaseLayerChange = (e) => {
      if (e.name === 'Claro') {
        setActiveBaseLayer('claro');
      } else if (e.name === 'Obscuro') {
        setActiveBaseLayer('obscuro');
      } else if (e.name === 'Satélite') {
        setActiveBaseLayer('satelite');
      }
    };
    map.on('baselayerchange', handleBaseLayerChange);
    return () => {
      map.off('baselayerchange', handleBaseLayerChange);
    };
  }, [map, setActiveBaseLayer]);
  return null;
};

const YEARS = [1980, 2000, 2010, 2016, 2020];

const MapViewer = () => {
  const [limEst, setLimEst] = useState(null);
  const [limMun, setLimMun] = useState(null);
  const [crecUrb, setCrecUrb] = useState(null);
  const [theme, setTheme] = useState(document.body.classList.contains('light-theme') ? 'light' : 'dark');
  
  const [activeBaseLayer, setActiveBaseLayer] = useState(
    document.body.classList.contains('light-theme') ? 'claro' : 'obscuro'
  );
  
  const [showCrecUrb, setShowCrecUrb] = useState(false);
  const [showLocRur, setShowLocRur] = useState(false);
  const [locRur, setLocRur] = useState(null);
  const [showRedVial, setShowRedVial] = useState(false);
  const [redVial, setRedVial] = useState(null);
  const [showViaFerrea, setShowViaFerrea] = useState(false);
  const [viaFerrea, setViaFerrea] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Evolution options for Crecimiento Urbano
  const [startYear, setStartYear] = useState(1980);
  const [endYear, setEndYear] = useState(2020);

  const handleYearClick = (year) => {
    const idx = YEARS.indexOf(year);
    const startIdx = YEARS.indexOf(startYear);
    const endIdx = YEARS.indexOf(endYear);
    
    if (idx === startIdx || idx === endIdx) return;
    
    const distStart = Math.abs(idx - startIdx);
    const distEnd = Math.abs(idx - endIdx);
    
    if (distStart < distEnd) {
      setStartYear(year);
    } else {
      setEndYear(year);
    }
  };

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isLight = document.body.classList.contains('light-theme');
      const newTheme = isLight ? 'light' : 'dark';
      setTheme(prevTheme => {
        if (prevTheme !== newTheme) {
          setActiveBaseLayer(newTheme === 'light' ? 'claro' : 'obscuro');
        }
        return newTheme;
      });
    });

    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // Load local GeoJSON data
    fetch('/Datos/Lim_Est_Base.json')
      .then(res => res.json())
      .then(data => setLimEst(data))
      .catch(err => console.error("Error loading Lim_Est_Base:", err));

    fetch('/Datos/Lim_Mun_Base.json')
      .then(res => res.json())
      .then(data => setLimMun(data))
      .catch(err => console.error("Error loading Lim_Mun_Base:", err));

    fetch('/Datos/Crec_Urb_1980_2020.geojson')
      .then(res => res.json())
      .then(data => setCrecUrb(data))
      .catch(err => console.error("Error loading Crec_Urb_1980_2020:", err));

    fetch('/Datos/Sociedad/Loc_rur.geojson')
      .then(res => res.json())
      .then(data => setLocRur(data))
      .catch(err => console.error("Error loading Loc_rur:", err));

    fetch('/Datos/Infraestructura/Red_vial.geojson')
      .then(res => res.json())
      .then(data => setRedVial(data))
      .catch(err => console.error("Error loading Red_vial:", err));

    fetch('/Datos/Infraestructura/Via_Ferrea.geojson')
      .then(res => res.json())
      .then(data => setViaFerrea(data))
      .catch(err => console.error("Error loading Via_Ferrea:", err));

    return () => observer.disconnect();
  }, []);

  const stateStyle = {
    fillColor: "transparent",
    color: "#0E6EC5", // primary blue
    weight: 2,
    opacity: 1,
    dashArray: '3',
  };

  const munStyle = {
    fillColor: "#0ACFD8", // cyan
    fillOpacity: 0.1,
    color: "#009CD8", // secondary blue
    weight: 1,
    opacity: 0.8
  };

  const startYearStyle = {
    fillColor: "#FF5252", // Red/orange for initial year
    fillOpacity: 0.15,
    color: "#FF5252",
    weight: 2.5,
    dashArray: "3, 5"
  };

  const endYearStyle = {
    fillColor: "#0FCE9A", // Teal/green for final year
    fillOpacity: 0.4,
    color: "#0FCE9A",
    weight: 2
  };

  return (
    <div className="map-container-wrapper">
      {/* Floating custom layers sidebar on the left */}
      <div className={`map-sidebar ${isSidebarOpen ? 'open' : 'collapsed'}`}>
        <button 
          className="sidebar-toggle-btn" 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title={isSidebarOpen ? "Contraer panel" : "Expandir panel"}
        >
          {isSidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>

        <div className="sidebar-header">
          <Layers size={20} className="header-icon" />
          <h3>Control de Capas</h3>
        </div>

        <div className="sidebar-section">
          <div className="section-title">
            <Layers size={14} />
            <span>Capas Temáticas</span>
          </div>
          <div className="overlay-options">
            <label className="switch-container">
              <input 
                type="checkbox" 
                checked={showCrecUrb} 
                onChange={(e) => setShowCrecUrb(e.target.checked)} 
              />
              <span className="switch-slider"></span>
              <span className="switch-label">Crecimiento Urbano (1980-2020)</span>
            </label>
            
            {showCrecUrb && (
              <div className="evolution-panel">
                <div className="timeline-container">
                  <div className="timeline-track">
                    <div 
                      className="timeline-highlight" 
                      style={{ 
                        left: `${YEARS.indexOf(startYear) * 25}%`, 
                        width: `${(YEARS.indexOf(endYear) - YEARS.indexOf(startYear)) * 25}%` 
                      }}
                    ></div>
                  </div>
                  <div className="timeline-ticks">
                    {YEARS.map((year, idx) => {
                      const isStart = year === startYear;
                      const isEnd = year === endYear;
                      const isInRange = year >= startYear && year <= endYear;
                      
                      let tickClass = "";
                      if (isStart) tickClass = "tick-start";
                      else if (isEnd) tickClass = "tick-end";
                      else if (isInRange) tickClass = "tick-in-range";

                      return (
                        <div 
                          key={year} 
                          className={`timeline-tick-wrapper ${tickClass}`}
                          style={{ left: `${idx * 25}%` }}
                          onClick={() => handleYearClick(year)}
                        >
                          <div className="timeline-tick-dot"></div>
                          <span className="timeline-tick-label">{year}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="evolution-range-display">
                  <span className="year-badge start">{startYear}</span>
                  <span className="arrow">➔</span>
                  <span className="year-badge end">{endYear}</span>
                </div>
              </div>
            )}
            
            <label className="switch-container" style={{ marginTop: 'var(--spacing-md)' }}>
              <input 
                type="checkbox" 
                checked={showLocRur} 
                onChange={(e) => setShowLocRur(e.target.checked)} 
              />
              <span className="switch-slider"></span>
              <span className="switch-label">Localidades Rurales</span>
            </label>

            <label className="switch-container" style={{ marginTop: 'var(--spacing-md)' }}>
              <input 
                type="checkbox" 
                checked={showRedVial} 
                onChange={(e) => setShowRedVial(e.target.checked)} 
              />
              <span className="switch-slider"></span>
              <span className="switch-label">Red Vial Nacional</span>
            </label>
            
            {showRedVial && (
              <div className="layer-legend">
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#C00000', height: '3px' }}></span>
                  <span className="legend-text">Carretera</span>
                </div>
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#F97316', height: '2px' }}></span>
                  <span className="legend-text">Avenida</span>
                </div>
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#78350F', height: '1.5px' }}></span>
                  <span className="legend-text">Calle</span>
                </div>
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#A16207', height: '2px' }}></span>
                  <span className="legend-text">Camino</span>
                </div>
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#64748B', height: '1.5px' }}></span>
                  <span className="legend-text">Otro</span>
                </div>
              </div>
            )}

            <label className="switch-container" style={{ marginTop: 'var(--spacing-md)' }}>
              <input 
                type="checkbox" 
                checked={showViaFerrea} 
                onChange={(e) => setShowViaFerrea(e.target.checked)} 
              />
              <span className="switch-slider"></span>
              <span className="switch-label">Vía Férrea</span>
            </label>
            
            {showViaFerrea && (
              <div className="layer-legend">
                <div className="legend-item">
                  <span className="legend-line" style={{ backgroundColor: '#00D2C4', height: '3px' }}></span>
                  <span className="legend-text">Tren Maya</span>
                </div>
                <div className="legend-item">
                  <div className="legend-line-dashed"></div>
                  <span className="legend-text">Vía Corta Mayab</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <MapContainer 
        center={[18.8315, -90.2222]} // Approximate center of Campeche
        zoom={7} 
        zoomControl={false}
        className="leaflet-map"
      >
        <ZoomControl position="bottomright" />
        <MapEvents setActiveBaseLayer={setActiveBaseLayer} />

        {/* Standard Layers Control on the top-right for base maps only */}
        <LayersControl position="topright" key={theme}>
          <LayersControl.BaseLayer checked={activeBaseLayer === 'claro'} name="Claro">
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer checked={activeBaseLayer === 'obscuro'} name="Obscuro">
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer checked={activeBaseLayer === 'satelite'} name="Satélite">
            <TileLayer
              attribution='&copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* Static/Always-on Overlays */}
        {limEst && (
          <GeoJSON key={`limest-${theme}`} data={limEst} style={stateStyle} />
        )}

        {limMun && (
          <GeoJSON key={`limmun-${theme}`} data={limMun} style={munStyle} />
        )}

        {/* Conditional Overlays Controlled by Sidebar */}
        {showCrecUrb && crecUrb && (
          <>
            {/* Render Final Year first (in background) */}
            <GeoJSON 
              key={`crecurb-end-${theme}-${endYear}`} 
              data={crecUrb} 
              filter={(feature) => parseInt(feature.properties.layer) === endYear}
              style={endYearStyle} 
            />
            {/* Render Initial Year second (on top) */}
            <GeoJSON 
              key={`crecurb-start-${theme}-${startYear}`} 
              data={crecUrb} 
              filter={(feature) => parseInt(feature.properties.layer) === startYear}
              style={startYearStyle} 
            />
          </>
        )}

        {showViaFerrea && viaFerrea && (
          <GeoJSON 
            key={`viaferrea-${theme}`} 
            data={viaFerrea} 
            style={(feature) => {
              const via = feature.properties.VIA;
              if (via === 'Tren Maya') {
                return {
                  color: "#00D2C4",
                  weight: 3.5,
                  opacity: 0.95
                };
              } else {
                return {
                  color: "#64748B",
                  weight: 2,
                  dashArray: "5, 5",
                  opacity: 0.85
                };
              }
            }}
            onEachFeature={(feature, layer) => {
              if (feature.properties) {
                const { VIA, SERVICIO, TIPO_VIA } = feature.properties;
                layer.bindPopup(`
                  <div style="font-family: sans-serif; padding: 2px; color: #333;">
                    <strong style="font-size: 14px;">${VIA || 'Vía Férrea'}</strong><br/>
                    <span style="font-size: 12px; color: #666;">Servicio: ${SERVICIO || 'N/D'}</span><br/>
                    <span style="font-size: 12px; color: #666;">Tipo: ${TIPO_VIA || 'N/D'}</span>
                  </div>
                `);
              }
            }}
          />
        )}

        {showRedVial && redVial && (
          <GeoJSON 
            key={`redvial-${theme}`} 
            data={redVial} 
            style={(feature) => {
              const tipo = feature.properties.TIPO_VIAL;
              if (tipo === 'Carretera' || tipo === 'Boulevard') {
                return { color: "#C00000", weight: 2.2, opacity: 0.9 };
              } else if (tipo === 'Avenida' || tipo === 'Circuito' || tipo === 'Prolongación') {
                return { color: "#F97316", weight: 1.6, opacity: 0.85 };
              } else if (tipo === 'Calle' || tipo === 'Privada' || tipo === 'Cerrada' || tipo === 'Callejón' || tipo === 'Diagonal') {
                return { color: "#78350F", weight: 1.0, opacity: 0.75 };
              } else if (tipo === 'Camino' || tipo === 'Vereda' || tipo === 'Andador') {
                return { color: "#A16207", weight: 1.4, opacity: 0.85 };
              }
              return { color: "#64748B", weight: 1.0, opacity: 0.75 }; // Otro
            }}
            onEachFeature={(feature, layer) => {
              if (feature.properties) {
                const name = feature.properties.NOM_VIAL || feature.properties.nombre || 'Carretera';
                layer.bindPopup(`
                  <div style="font-family: sans-serif; padding: 2px; color: #333;">
                    <strong style="font-size: 14px;">${name}</strong><br/>
                    <span style="font-size: 12px; color: #666;">Red Vial Nacional</span>
                  </div>
                `);
              }
            }}
          />
        )}

        {showLocRur && locRur && (
          <GeoJSON 
            key={`locrur-${theme}`} 
            data={locRur} 
            pointToLayer={(feature, latlng) => {
              return L.circleMarker(latlng, {
                radius: 4,
                fillColor: "#FFB300", // Gold/Amber circle
                color: "#FFFFFF",
                weight: 1,
                opacity: 1,
                fillOpacity: 0.9
              });
            }}
            onEachFeature={(feature, layer) => {
              if (feature.properties) {
                const { NOMGEO, NOM_MUN, POB1 } = feature.properties;
                layer.bindPopup(`
                  <div style="font-family: sans-serif; padding: 2px; color: #333;">
                    <strong style="font-size: 14px;">${NOMGEO}</strong><br/>
                    <span style="font-size: 12px; color: #666;">Municipio: ${NOM_MUN}</span><br/>
                    <span style="font-size: 12px; color: #666;">Población: ${POB1 !== undefined && POB1 >= 0 ? POB1 : 'N/D'}</span>
                  </div>
                `);
              }
            }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default MapViewer;
