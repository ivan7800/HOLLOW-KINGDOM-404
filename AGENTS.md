# HOLLOW KINGDOM-404 · mantenimiento

Leer PROJECT-STATE.md y QA-REPORT.md antes de modificar sistemas. La edición en curso es 0.9.0. Mantener la orientación opcional, la paridad ES/EN y el funcionamiento mediante archivo local. Trabajar sobre src, public, tools y data. Dist y release son salidas de compilación.

- Ejecutar npm run verify después de cada cambio. Mantener el recorrido de campaña y el de todos los vestigios. En cambios visuales ejecutar npm run qa y npm run test:portable. Revisar de forma visual qa/screens.
- No cambiar el orden de objetos ni reutilizar identificadores de guardado sin migración. Si hacen falta campos, incluir valores iniciales, migración, validación y regresión. Añadir objetos detrás de los existentes.
- Documentar qué se probó con entrada simulada, qué se probó con navegador y qué se probó en hardware físico. Mantener el resultado negativo de las plataformas no verificadas.
- La versión publicada se construye sin HK_QA. No incluir tokens, datos de usuarios ni módulos de Node en los artefactos web. Documentar el origen y los permisos de los recursos incorporados.
- El destino futuro es ivan7800/HOLLOW-KINGDOM-404. Mantener los flujos de validación y publicación separados. Publicar únicamente por orden del titular.
