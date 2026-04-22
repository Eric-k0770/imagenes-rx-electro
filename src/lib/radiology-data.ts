
export const radiologyData = [
    {
        region: "Cráneo y cara",
        subdivisiones: [
            { nombre: "Cráneo", proyecciones: ["AP", "PA", "Lateral", "Towne (AP axial)", "Caldwell (PA axial)", "Submento‑vértice (SMV)"] },
            { nombre: "Órbitas / Huesos nasales", proyecciones: ["PA/Caldwell", "Waters (occipitomentoniana)", "Lateral", "Órbitas con proyección oblicua"] },
            { nombre: "Senos paranasales", proyecciones: ["Waters, Caldwell, Lateral"] },
            { nombre: "Huesos malares / cigomáticos", proyecciones: ["Waters", "SMV", "Oblicuas"] },
            { nombre: "Mandíbula", proyecciones: ["AP/PA", "Lateral oblicua (ramas)", "Towne para cóndilos"] },
            { nombre: "ATM (Articulación Temporomandibular)", proyecciones: ["Schüller u oblicua lateral", "Proyecciones boca abierta/cerrada"] },
            { nombre: "Dentales (Intraorales)", proyecciones: ["Periapicales", "Aleta de mordida (bite‑wing)", "Oclusales", "Panorámica (ortopantomografía)"] }
        ]
    },
    {
        region: "Columna vertebral",
        subdivisiones: [
            { nombre: "Cervical", proyecciones: ["AP", "Lateral", "Oblicuas", "Cérvico‑torácica"] },
            { nombre: "Torácica", proyecciones: ["AP", "Lateral"] },
            { nombre: "Lumbar", proyecciones: ["AP", "Lateral", "Oblicuas"] },
            { nombre: "Sacro y cóccix", proyecciones: ["AP/PA", "AP/PA axial", "Lateral"] }
        ]
    },
    {
        region: "Tórax y pared torácica",
        subdivisiones: [
            { nombre: "Tórax (pulmones)", proyecciones: ["PA (de pie)", "Lateral", "AP portátil en cama", "Decúbito lateral con rayo horizontal"] },
            { nombre: "Tórax (Corazón)", proyecciones: ["AP", "PA", "Lateral"] },
            { nombre: "Costillas", proyecciones: ["AP/PA según hemitorax", "Oblicuas"] },
            { nombre: "Esternón", proyecciones: ["RAO (oblicua anterior derecha)", "Lateral"] },
            { nombre: "Clavículas", proyecciones: ["AP", "AP axial"] }
        ]
    },
    {
        region: "Abdomen",
        subdivisiones: [
            { nombre: "Abdomen simple", proyecciones: ["AP supino", "De pie", "Decúbito lateral izquierdo con rayo horizontal"] }
        ]
    },
    {
        region: "Pelvis y cadera",
        subdivisiones: [
            { nombre: "Pelvis", proyecciones: ["AP"] },
            { nombre: "Acetábulo", proyecciones: ["Oblicuas"] },
            { nombre: "Pelvis inlet/outlet", proyecciones: ["Proyecciones axiales"] },
            { nombre: "Cadera", proyecciones: ["AP de pelvis/cadera", "Lateral", "Lateral cruzada"] }
        ]
    },
    {
        region: "Miembro superior",
        subdivisiones: [
            { nombre: "Hombro", proyecciones: ["AP rotación externa/interna", "Oblicua verdadera", "Escapular “Y”", "Axilar", "Lateral transtorácica"] },
            { nombre: "Escápula", proyecciones: ["AP", "Lateral"] },
            { nombre: "Húmero", proyecciones: ["AP", "Lateral"] },
            { nombre: "Codo", proyecciones: ["AP", "Lateral", "Oblicua interna (cúbito)", "Oblicua externa (radio)"] },
            { nombre: "Antebrazo (radio/cúbito)", proyecciones: ["AP", "Lateral"] },
            { nombre: "Muñeca", proyecciones: ["PA", "Oblicua", "Lateral", "Escafoides", "Carpal túnel"] },
            { nombre: "Mano", proyecciones: ["PA", "Oblicua", "Lateral"] },
            { nombre: "Dedos", proyecciones: ["PA", "Oblicua", "Lateral", "Pulgar AP", "Pulgar oblicua", "Pulgar lateral"] }
        ]
    },
    {
        region: "Miembro inferior",
        subdivisiones: [
            { nombre: "Cadera / fémur", proyecciones: ["Fémur AP y lateral"] },
            { nombre: "Rodilla", proyecciones: ["AP", "Lateral", "Oblicuas", "Intercondíleas", "Patelofemoral"] },
            { nombre: "Pierna (tibia/peroné)", proyecciones: ["AP", "Lateral"] },
            { nombre: "Tobillo", proyecciones: ["AP", "Lateral"] },
            { nombre: "Pie", proyecciones: ["AP dorsoplantar", "Oblicua medial", "Lateral", "Calcáneo axial y lateral"] },
            { nombre: "Dedos del pie", proyecciones: ["PA", "Oblicua", "Lateral", "Pulgar AP", "Pulgar oblicua", "Pulgar lateral"] }
        ]
    },
    {
        region: "Pélvico‑obstétrico (cuando aplica en Rx)",
        subdivisiones: [
            { nombre: "Pelvimetría ósea", proyecciones: ["Proyecciones AP"] }
        ]
    }
];
