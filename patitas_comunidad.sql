-- MySQL dump 10.13  Distrib 8.4.13, for Win64 (x86_64)
--
-- Host: localhost    Database: patitas_comunidad
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `animales`
--

DROP TABLE IF EXISTS `animales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `animales` (
  `idAnimal` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(60) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `especie` varchar(40) COLLATE utf8mb4_general_ci NOT NULL,
  `edadAproximada` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_general_ci NOT NULL,
  `fotoUrl` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`idAnimal`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `animales`
--

LOCK TABLES `animales` WRITE;
/*!40000 ALTER TABLE `animales` DISABLE KEYS */;
INSERT INTO `animales` VALUES (1,'Xio','Perro','2 a?os','Perfil de ejemplo. Cari?osa y juguetona.','/imagenes/DOBERMAN.png'),(2,'Dulce','Perro','3 a?os','Perfil de ejemplo. Le gusta salir a caminar.','/imagenes/OJONES.png'),(3,'Deisy','Perro','1 a?o','Perfil de ejemplo. Es curiosa y activa.','/imagenes/CHIGUAGUA.png');
/*!40000 ALTER TABLE `animales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reportes`
--

DROP TABLE IF EXISTS `reportes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reportes` (
  `idReporte` int unsigned NOT NULL AUTO_INCREMENT,
  `idAnimal` int unsigned NOT NULL,
  `tipoReporte` enum('perdido','encontrado','callejero','adopcion') COLLATE utf8mb4_general_ci NOT NULL,
  `zona` varchar(120) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `telefonoContacto` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `correoContacto` varchar(120) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `estadoReporte` enum('pendiente','publicado','atendido','adoptado') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'pendiente',
  `fechaReporte` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idReporte`),
  KEY `fk_reportes_animales` (`idAnimal`),
  KEY `idx_reportes_tipo_estado` (`tipoReporte`,`estadoReporte`),
  CONSTRAINT `fk_reportes_animales` FOREIGN KEY (`idAnimal`) REFERENCES `animales` (`idAnimal`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reportes`
--

LOCK TABLES `reportes` WRITE;
/*!40000 ALTER TABLE `reportes` DISABLE KEYS */;
INSERT INTO `reportes` VALUES (1,1,'adopcion','Zona de ejemplo',NULL,NULL,'publicado','2026-10-29 00:32:06'),(2,2,'adopcion','Zona de ejemplo',NULL,NULL,'publicado','2026-10-29 00:32:06'),(3,3,'adopcion','Zona de ejemplo',NULL,NULL,'publicado','2026-10-29 00:32:06');
/*!40000 ALTER TABLE `reportes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `solicitudesadopcion`
--

DROP TABLE IF EXISTS `solicitudesadopcion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `solicitudesadopcion` (
  `idSolicitud` int unsigned NOT NULL AUTO_INCREMENT,
  `idAnimal` int unsigned NOT NULL,
  `nombrePersona` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `correo` varchar(120) COLLATE utf8mb4_general_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_general_ci,
  `estadoSolicitud` enum('pendiente','contactada','aceptada','rechazada') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'pendiente',
  `fechaSolicitud` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idSolicitud`),
  KEY `fk_solicitudes_animales` (`idAnimal`),
  CONSTRAINT `fk_solicitudes_animales` FOREIGN KEY (`idAnimal`) REFERENCES `animales` (`idAnimal`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `solicitudesadopcion`
--

LOCK TABLES `solicitudesadopcion` WRITE;
/*!40000 ALTER TABLE `solicitudesadopcion` DISABLE KEYS */;
INSERT INTO `solicitudesadopcion` VALUES (1,1,'ERICK','5645788090','eirckjaviralvarezoliva@gmail.com','es adorable','aceptada','2026-10-29 19:46:26'),(2,2,'luz','7896543210','luz@gmail.com','porque me interesa tenerla','pendiente','2026-11-04 23:09:54'),(3,2,'Daviv','4545454545','david@gmail.com','por que si','pendiente','2026-11-06 21:26:00');
/*!40000 ALTER TABLE `solicitudesadopcion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `idUsuario` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `correo` varchar(120) COLLATE utf8mb4_general_ci NOT NULL,
  `passwordHash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `rol` enum('administrador','moderador') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'moderador',
  `fechaCreacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idUsuario`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Erick Javier Alvarez Oliva','erickjavieralvarezoliva@gmail.com','$2b$10$yvMnJvQ8ZdSLZWZPejkMouP060nYzyVshpXOB/GjtGeobj2F7tBei','moderador','2026-12-01 22:06:15');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 18:00:17
