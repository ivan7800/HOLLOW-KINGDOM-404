# Datos y seguridad · 0.9.0

El cliente no incorpora cuentas, telemetría, publicidad ni pagos. El juego usa localStorage con las claves hollow404.v2.0 a hollow404.v2.3, sus copias .bak y hk404.config. La caché PWA guarda los recursos de la distribución. Los JSON exportados contienen progreso y estado del personaje.

Las partidas se consideran entradas no fiables. Se comprueban versión, suma FNV de 32 bits, tamaño, colección de objetos, tablas de índices y valores numéricos. El límite de importación del selector es de 800 000 bytes. La suma detecta daños accidentales. Un tercero puede recalcularla. No hay autenticidad criptográfica ni protección antitrampas. Los guardados válidos pueden modificarse. La migración v1 admite el envoltorio de desarrollo con state de estructura compatible. No existe un formato previo publicado de otros juegos.

Almacenar un JSON de respaldo antes de cambiar de carpeta, navegador o dominio. En navegación privada o con almacenamiento bloqueado puede fallar la persistencia. El archivo local y una dirección HTTPS suelen disponer de almacenes distintos. Los proyectos bajo un mismo origen web pueden compartir acceso a localStorage. Las claves llevan prefijo propio. No introducir datos sensibles.

El servidor de desarrollo escucha en 127.0.0.1. Para distribución pública usar alojamiento estático con HTTPS. El código de pruebas tiene una compilación instrumentada. La distribución debe generarse sin HK_QA=1. Si detectas una incidencia, informa de forma privada al responsable con versión, navegador y pasos mínimos. Omite partidas y datos personales de los informes públicos.
