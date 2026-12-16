<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        // Arreglo para clasificaciones.php (por Jaime)
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($script)) {
                throw new Exception("No se pudo ejecutar el script SQL: " . $conexion->error);
            }

            do {
                $resultado = $conexion->store_result();
                if ($resultado !== false) {
                    $resultado->free();
                }

                if (!$conexion->more_results()) {
                    break;
                }

                if (!$conexion->next_result()) {
                    throw new Exception("Error al ejecutar el script SQL: " . $conexion->error);
                }
            } while (true);

            return "Base de datos '{$this->database}' creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $script = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->query($script)) {
                throw new Exception("No se pudo ejecutar el script de borrado: " . $conexion->error);
            }

            return "Base de datos '{$this->database}' borrada correctamente.";
        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* El script reactiva las claves foráneas antes de finalizar */
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            $script = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($script)) {
                throw new Exception("No se pudo ejecutar el script de reinicialización: " . $conexion->error);
            }

            do {
                $resultado = $conexion->store_result();
                if ($resultado !== false) {
                    $resultado->free();
                }

                if (!$conexion->more_results()) {
                    break;
                }

                if (!$conexion->next_result()) {
                    throw new Exception("Error al ejecutar el script de reinicialización: " . $conexion->error);
                }
            } while (true);

            return "Base de datos '{$this->database}' inicializada correctamente.";
        } catch (Exception $e) {
            return "Error al inicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Carga la información de las etapas desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $archivo = null;
        $conexion = null;
        $sentenciaPreparada = null;

        try {
            $script = $this->leerScriptSQL("insertarEtapa.sql");
            $archivo = fopen(__DIR__ . DIRECTORY_SEPARATOR . "etapas.csv", "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo etapas.csv.");
            }

            if (fgetcsv($archivo, 1000, ";") === false) {
                throw new Exception("El archivo etapas.csv está vacío o no se pudo leer.");
            }

            $conexion = $this->conectarBaseDatos();
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la inserción de etapas: " . $conexion->error);
            }

            $numeroLinea = 1;
            $etapasCargadas = 0;
            while (($fila = fgetcsv($archivo, 1000, ";")) !== false) {
                $numeroLinea++;
                if ($fila === [null]) {
                    continue;
                }
                if (count($fila) < 5) {
                    throw new Exception("La línea $numeroLinea de etapas.csv no tiene todos los campos requeridos.");
                }
                for ($indice = 0; $indice < 5; $indice++) {
                    if (!is_string($fila[$indice])) {
                        throw new Exception("Los datos de la línea $numeroLinea de etapas.csv no son válidos.");
                    }
                }

                $etapa = filter_var(trim($fila[0]), FILTER_VALIDATE_INT);
                $fecha = trim($fila[1]);
                $salida = trim($fila[2]);
                $llegada = trim($fila[3]);
                if ($etapa === false || $fecha === "" || $salida === "" || $llegada === ""
                    || !preg_match('/^\s*(\d+(?:[.,]\d+)?)\s*km\s*$/i', $fila[4], $coincidencias)) {
                    throw new Exception("Los datos de la línea $numeroLinea de etapas.csv no son válidos.");
                }

                $kilometros = (float) str_replace(",", ".", $coincidencias[1]);
                if (!$sentenciaPreparada->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros)
                    || !$sentenciaPreparada->execute()) {
                    throw new Exception("No se pudo insertar la etapa de la línea $numeroLinea: " . $sentenciaPreparada->error);
                }
                $etapasCargadas++;
            }

            if ($etapasCargadas === 0) {
                throw new Exception("El archivo etapas.csv no contiene etapas para importar.");
            }

            return "Etapas cargadas correctamente ($etapasCargadas registros).";
        } catch (Exception $e) {
            return "Error al cargar las etapas desde el CSV: " . $e->getMessage();
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
            if (is_resource($archivo)) {
                fclose($archivo);
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $sentenciaEquipo = null;
        $sentenciaCorredor = null;

        try {
            $ruta = dirname(__DIR__) . DIRECTORY_SEPARATOR . "js" . DIRECTORY_SEPARATOR . "lavuelta.json";
            $contenido = file_get_contents($ruta);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo lavuelta.json.");
            }

            $datos = json_decode($contenido, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception("El archivo lavuelta.json no contiene JSON válido: " . json_last_error_msg());
            }
            if (!is_array($datos) || !isset($datos["equipos"])
                || !is_array($datos["equipos"]) || count($datos["equipos"]) === 0) {
                throw new Exception("El archivo lavuelta.json no contiene equipos.");
            }

            $scriptEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $scriptCorredor = $this->leerScriptSQL("insertarCorredor.sql");
            $conexion = $this->conectarBaseDatos();

            $sentenciaEquipo = $conexion->prepare($scriptEquipo);
            if ($sentenciaEquipo === false) {
                throw new Exception("No se pudo preparar la inserción de equipos: " . $conexion->error);
            }
            $sentenciaCorredor = $conexion->prepare($scriptCorredor);
            if ($sentenciaCorredor === false) {
                throw new Exception("No se pudo preparar la inserción de corredores: " . $conexion->error);
            }

            $idEquipo = 0;
            $equiposCargados = 0;
            $corredoresCargados = 0;
            foreach ($datos["equipos"] as $equipo) {
                if (!is_array($equipo)
                    || !isset($equipo["codigo_uci"], $equipo["nombre"], $equipo["corredores"])
                    || !is_string($equipo["codigo_uci"])
                    || !is_string($equipo["nombre"])
                    || !is_array($equipo["corredores"])) {
                    throw new Exception("Se encontró un equipo con datos incompletos o inválidos.");
                }

                $idEquipo++;
                $codigoUci = trim($equipo["codigo_uci"]);
                $nombreEquipo = trim($equipo["nombre"]);
                if ($codigoUci === "" || $nombreEquipo === "") {
                    throw new Exception("Se encontró un equipo con código o nombre vacío.");
                }
                if (!$sentenciaEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo)
                    || !$sentenciaEquipo->execute()) {
                    throw new Exception("No se pudo insertar el equipo '$codigoUci': " . $sentenciaEquipo->error);
                }
                $equiposCargados++;

                foreach ($equipo["corredores"] as $corredor) {
                    if (!is_array($corredor)
                        || !isset($corredor["dorsal"], $corredor["nombre"], $corredor["apellidos"], $corredor["nacionalidad_codigo"])
                        || !is_string($corredor["nombre"])
                        || !is_string($corredor["apellidos"])
                        || !is_string($corredor["nacionalidad_codigo"])) {
                        throw new Exception("Se encontró un corredor con datos incompletos o inválidos.");
                    }

                    $dorsal = filter_var($corredor["dorsal"], FILTER_VALIDATE_INT);
                    $nombreCorredor = trim($corredor["nombre"] . " " . $corredor["apellidos"]);
                    $nacionalidad = trim($corredor["nacionalidad_codigo"]);
                    if ($dorsal === false || $nombreCorredor === "" || strlen($nacionalidad) !== 3) {
                        throw new Exception("Se encontró un corredor con dorsal, nombre o nacionalidad inválidos.");
                    }
                    if (!$sentenciaCorredor->bind_param("issi", $dorsal, $nombreCorredor, $nacionalidad, $idEquipo)
                        || !$sentenciaCorredor->execute()) {
                        throw new Exception("No se pudo insertar el corredor con dorsal $dorsal: " . $sentenciaCorredor->error);
                    }
                    $corredoresCargados++;
                }
            }

            return "Equipos y corredores cargados correctamente ($equiposCargados equipos y $corredoresCargados corredores).";
        } catch (Exception $e) {
            return "Error al cargar equipos y corredores desde JSON: " . $e->getMessage();
        } finally {
            if ($sentenciaCorredor !== null) {
                $sentenciaCorredor->close();
            }
            if ($sentenciaEquipo !== null) {
                $sentenciaEquipo->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $sentenciaPreparada = null;

        try {
            $ruta = __DIR__ . DIRECTORY_SEPARATOR . "abandonos.xml";
            $contenido = file_get_contents($ruta);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo abandonos.xml.");
            }

            $xml = new SimpleXMLElement($contenido, LIBXML_NONET);
            if ($xml->getName() !== "abandonos") {
                throw new Exception("El elemento raíz de abandonos.xml no es válido.");
            }

            $script = $this->leerScriptSQL("insertarAbandono.sql");
            $conexion = $this->conectarBaseDatos();
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la inserción de abandonos: " . $conexion->error);
            }

            $abandonosCargados = 0;
            foreach ($xml->etapa as $etapaXML) {
                $numeroEtapa = filter_var((string) $etapaXML["numero"], FILTER_VALIDATE_INT);
                if ($numeroEtapa === false || $numeroEtapa < 1 || $numeroEtapa > 21) {
                    throw new Exception("Se encontró una etapa con número inválido en abandonos.xml.");
                }

                foreach ($etapaXML->abandono as $abandonoXML) {
                    $dorsal = filter_var((string) $abandonoXML["dorsal"], FILTER_VALIDATE_INT);
                    $motivo = trim((string) $abandonoXML);
                    if ($dorsal === false || $dorsal < 1 || $motivo === "") {
                        throw new Exception("Se encontró un abandono con dorsal o motivo inválido.");
                    }

                    if (!$sentenciaPreparada->bind_param("iis", $dorsal, $numeroEtapa, $motivo)
                        || !$sentenciaPreparada->execute()) {
                        throw new Exception("No se pudo insertar el abandono del dorsal $dorsal: " . $sentenciaPreparada->error);
                    }
                    $abandonosCargados++;
                }
            }

            if ($abandonosCargados === 0) {
                throw new Exception("El archivo abandonos.xml no contiene abandonos para importar.");
            }

            return "Abandonos cargados correctamente ($abandonosCargados registros).";
        } catch (Exception $e) {
            return "Error al cargar abandonos desde XML: " . $e->getMessage();
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $archivo = null;
            $corredores = [];

            try {
                $archivo = fopen(__DIR__ . DIRECTORY_SEPARATOR . "etapa21.csv", "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el archivo etapa21.csv.");
                }

                $cabecera = fgetcsv($archivo, 1000, ";");
                if ($cabecera === false || count($cabecera) < 8) {
                    throw new Exception("La cabecera de etapa21.csv no es válida.");
                }

                $numeroLinea = 1;
                while (($fila = fgetcsv($archivo, 1000, ";")) !== false) {
                    $numeroLinea++;
                    if ($fila === [null]) {
                        continue;
                    }
                    if (count($fila) < 8) {
                        throw new Exception("La línea $numeroLinea de etapa21.csv no contiene todos los campos.");
                    }

                    for ($indice = 0; $indice < 8; $indice++) {
                        if (!is_string($fila[$indice])) {
                            throw new Exception("Los datos de la línea $numeroLinea de etapa21.csv no son válidos.");
                        }
                    }

                    $corredores[] = new Corredor(
                        trim($fila[0]),
                        trim($fila[1]),
                        trim($fila[2]),
                        trim($fila[3]),
                        trim($fila[4]),
                        trim($fila[5]),
                        trim($fila[6]),
                        trim($fila[7])
                    );
                }

                return $corredores;
            } finally {
                if (is_resource($archivo)) {
                    fclose($archivo);
                }
            }
        }

        if ($numEtapa < 1 || $numEtapa > 20) {
            throw new InvalidArgumentException("El número de etapa debe estar entre 1 y 21.");
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }
    
    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $sentenciaPreparada = null;

        try {
            if ($etapa < 1 || $etapa > 21) {
                throw new InvalidArgumentException("El número de etapa debe estar entre 1 y 21.");
            }

            set_time_limit(0);
            $scriptVaciar = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $scriptInsertar = $this->leerScriptSQL("insertarClasificacionEtapa.sql");
            $conexion = $this->conectarBaseDatos();

            if (!$conexion->query($scriptVaciar)) {
                throw new Exception("No se pudieron vaciar las clasificaciones: " . $conexion->error);
            }

            $sentenciaPreparada = $conexion->prepare($scriptInsertar);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la inserción de clasificaciones: " . $conexion->error);
            }

            $clasificacionesCargadas = 0;
            for ($numeroEtapa = 1; $numeroEtapa <= $etapa; $numeroEtapa++) {
                $corredores = $this->descargarDatosEtapa($numeroEtapa);
                foreach ($corredores as $corredor) {
                    if (!$corredor instanceof Corredor) {
                        throw new Exception("El scraper devolvió datos de corredor no válidos para la etapa $numeroEtapa.");
                    }

                    $dorsal = filter_var($corredor->dorsal, FILTER_VALIDATE_INT);
                    $posicion = filter_var($corredor->puesto, FILTER_VALIDATE_INT);
                    if ($dorsal === false || $posicion === false) {
                        throw new Exception("El dorsal o la posición de un corredor no son válidos en la etapa $numeroEtapa.");
                    }
                    if ($dorsal === 0 && $posicion === 0) {
                        continue;
                    }
                    if ($dorsal < 1 || $posicion < 1) {
                        throw new Exception("El dorsal o la posición de un corredor no son válidos en la etapa $numeroEtapa.");
                    }

                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);
                    if (!$sentenciaPreparada->bind_param(
                        "iiiiii",
                        $numeroEtapa,
                        $dorsal,
                        $posicion,
                        $tiempo,
                        $bonificacion,
                        $penalizacion
                    ) || !$sentenciaPreparada->execute()) {
                        throw new Exception(
                            "No se pudo insertar la clasificación del dorsal $dorsal en la etapa $numeroEtapa: "
                            . $sentenciaPreparada->error
                        );
                    }
                    $clasificacionesCargadas++;
                }
            }

            return "Clasificaciones cargadas correctamente hasta la etapa $etapa ($clasificacionesCargadas registros).";
        } catch (Exception $e) {
            return "Error al cargar las clasificaciones: " . $e->getMessage();
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Abre una única conexión, detecta la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        $sentenciaPreparada = null;

        try {
            $conexion = $this->conectarBaseDatos();
            $script = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la consulta de la última etapa: " . $conexion->error);
            }

            if (!$sentenciaPreparada->execute()
                || !$sentenciaPreparada->bind_result($ultimaEtapa)
                || $sentenciaPreparada->fetch() !== true) {
                throw new Exception("No se pudo consultar la última etapa: " . $sentenciaPreparada->error);
            }

            $sentenciaPreparada->close();
            $sentenciaPreparada = null;

            if ($ultimaEtapa === null) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa'   => '',
                    'etapa'       => [],
                    'general'     => [],
                    'equipos'     => []
                ];
            }

            $etapaActual = (int) $ultimaEtapa;
            return [
                'etapaActual' => $etapaActual,
                'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapaActual),
                'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                'general'     => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];
        } catch (Exception $e) {
            throw new Exception("No se pudieron obtener las clasificaciones: " . $e->getMessage(), 0, $e);
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $sentenciaPreparada = null;

        try {
            $script = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la consulta de información de etapa: " . $conexion->error);
            }

            if (!$sentenciaPreparada->bind_param("i", $etapa)
                || !$sentenciaPreparada->execute()
                || !$sentenciaPreparada->bind_result($salida, $llegada, $fecha)) {
                throw new Exception("No se pudo consultar la información de la etapa $etapa: " . $sentenciaPreparada->error);
            }

            if ($sentenciaPreparada->fetch() !== true) {
                throw new Exception("No se encontró información para la etapa $etapa.");
            }

            if (!is_string($salida) || !is_string($llegada) || !is_string($fecha)) {
                throw new Exception("La información de la etapa $etapa no tiene un formato válido.");
            }

            $fechaFormateada = DateTime::createFromFormat("!Y-m-d", $fecha);
            if ($fechaFormateada === false || $fechaFormateada->format("Y-m-d") !== $fecha) {
                throw new Exception("La fecha de la etapa $etapa no tiene un formato válido.");
            }

            return $salida . " > " . $llegada . " - " . $fechaFormateada->format("d/m/Y");
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
        }
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $sentenciaPreparada = null;

        try {
            $script = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la consulta de clasificación: " . $conexion->error);
            }

            if (!$sentenciaPreparada->bind_param("i", $etapa)
                || !$sentenciaPreparada->execute()
                || !$sentenciaPreparada->bind_result($posicion, $dorsal, $ciclista, $nacionalidad, $equipo, $tiempo)) {
                throw new Exception("No se pudo consultar la clasificación de la etapa $etapa: " . $sentenciaPreparada->error);
            }

            $clasificacion = [];
            while (true) {
                $resultado = $sentenciaPreparada->fetch();
                if ($resultado === null) {
                    break;
                }
                if ($resultado === false) {
                    throw new Exception("Error al leer la clasificación de la etapa $etapa: " . $sentenciaPreparada->error);
                }

                $clasificacion[] = [
                    "posicion" => $posicion,
                    "dorsal" => $dorsal,
                    "ciclista" => $ciclista,
                    "nacionalidad" => $nacionalidad,
                    "equipo" => $equipo,
                    "tiempo" => $tiempo
                ];
            }

            return $clasificacion;
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
        }
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $sentenciaPreparada = null;

        try {
            $script = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la consulta de clasificación general: " . $conexion->error);
            }

            if (!$sentenciaPreparada->bind_param("ii", $hastaEtapa, $hastaEtapa)
                || !$sentenciaPreparada->execute()
                || !$sentenciaPreparada->bind_result(
                    $dorsal,
                    $ciclista,
                    $nacionalidad,
                    $equipo,
                    $totalSegundos,
                    $tiempoTotal
                )) {
                throw new Exception(
                    "No se pudo consultar la clasificación general hasta la etapa $hastaEtapa: "
                    . $sentenciaPreparada->error
                );
            }

            $clasificacion = [];
            $posicion = 1;
            while (true) {
                $resultado = $sentenciaPreparada->fetch();
                if ($resultado === null) {
                    break;
                }
                if ($resultado === false) {
                    throw new Exception(
                        "Error al leer la clasificación general: " . $sentenciaPreparada->error
                    );
                }

                $clasificacion[] = [
                    "posicion" => $posicion,
                    "dorsal" => $dorsal,
                    "ciclista" => $ciclista,
                    "nacionalidad" => $nacionalidad,
                    "equipo" => $equipo,
                    "tiempo" => $tiempoTotal
                ];
                $posicion++;
            }

            return $clasificacion;
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
        }
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $sentenciaPreparada = null;

        try {
            $script = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $sentenciaPreparada = $conexion->prepare($script);
            if ($sentenciaPreparada === false) {
                throw new Exception("No se pudo preparar la consulta de clasificación por equipos: " . $conexion->error);
            }

            if (!$sentenciaPreparada->bind_param("i", $hastaEtapa)
                || !$sentenciaPreparada->execute()
                || !$sentenciaPreparada->bind_result(
                    $numeroEtapa,
                    $idEquipo,
                    $codigoUci,
                    $nombreEquipo,
                    $tiempoSegundos
                )) {
                throw new Exception(
                    "No se pudo consultar la clasificación por equipos hasta la etapa $hastaEtapa: "
                    . $sentenciaPreparada->error
                );
            }

            $totalesEquipos = [];
            $etapaActual = null;
            $equipoActual = null;
            $tiemposIncluidos = 0;

            while (true) {
                $resultado = $sentenciaPreparada->fetch();
                if ($resultado === null) {
                    break;
                }
                if ($resultado === false) {
                    throw new Exception(
                        "Error al leer la clasificación por equipos: " . $sentenciaPreparada->error
                    );
                }

                $numeroEtapa = (int) $numeroEtapa;
                $idEquipo = (int) $idEquipo;
                if ($numeroEtapa !== $etapaActual || $idEquipo !== $equipoActual) {
                    $etapaActual = $numeroEtapa;
                    $equipoActual = $idEquipo;
                    $tiemposIncluidos = 0;
                }

                if ($tiemposIncluidos < 3) {
                    if (!isset($totalesEquipos[$idEquipo])) {
                        $totalesEquipos[$idEquipo] = [
                            "codigo_uci" => $codigoUci,
                            "equipo" => $nombreEquipo,
                            "segundos" => 0
                        ];
                    }
                    $totalesEquipos[$idEquipo]["segundos"] += (int) $tiempoSegundos;
                    $tiemposIncluidos++;
                }
            }

            uasort($totalesEquipos, function (array $equipoA, array $equipoB): int {
                return $equipoA["segundos"] <=> $equipoB["segundos"];
            });

            $clasificacion = [];
            $posicion = 1;
            foreach ($totalesEquipos as $equipo) {
                $totalSegundos = $equipo["segundos"];
                $tiempo = sprintf(
                    "%02d:%02d:%02d",
                    intdiv($totalSegundos, 3600),
                    intdiv($totalSegundos % 3600, 60),
                    $totalSegundos % 60
                );

                $clasificacion[] = [
                    "posicion" => $posicion,
                    "codigo_uci" => $equipo["codigo_uci"],
                    "equipo" => $equipo["equipo"],
                    "tiempo" => $tiempo
                ];
                $posicion++;
            }

            return $clasificacion;
        } finally {
            if ($sentenciaPreparada !== null) {
                $sentenciaPreparada->close();
            }
        }
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
