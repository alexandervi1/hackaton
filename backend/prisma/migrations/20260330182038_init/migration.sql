-- CreateTable
CREATE TABLE "Rol" (
    "IdRol" SERIAL NOT NULL,
    "NombreRol" TEXT NOT NULL,
    "Descripcion" TEXT,

    CONSTRAINT "Rol_pkey" PRIMARY KEY ("IdRol")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "IdUsuario" SERIAL NOT NULL,
    "NombreCompleto" TEXT NOT NULL,
    "CorreoInstitucional" TEXT NOT NULL,
    "Estado" BOOLEAN NOT NULL DEFAULT true,
    "IdRol" INTEGER NOT NULL,
    "IdHorario" INTEGER,
    "IdJefeDirecto" INTEGER,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("IdUsuario")
);

-- CreateTable
CREATE TABLE "Ubicacion" (
    "IdUbicacion" SERIAL NOT NULL,
    "CodigoUbicacion" TEXT NOT NULL,
    "Direccion" TEXT NOT NULL,
    "Latitud" DOUBLE PRECISION NOT NULL,
    "Longitud" DOUBLE PRECISION NOT NULL,
    "RadioPermitido" DOUBLE PRECISION NOT NULL,
    "Sede" TEXT NOT NULL,
    "Estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Ubicacion_pkey" PRIMARY KEY ("IdUbicacion")
);

-- CreateTable
CREATE TABLE "Horario" (
    "IdHorario" SERIAL NOT NULL,
    "NombreHorario" TEXT NOT NULL,
    "HoraInicio" TIME NOT NULL,
    "HoraFin" TIME NOT NULL,
    "Estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Horario_pkey" PRIMARY KEY ("IdHorario")
);

-- CreateTable
CREATE TABLE "Asistencia" (
    "IdAsistencia" SERIAL NOT NULL,
    "FechaHoraIngreso" TIMESTAMP(3) NOT NULL,
    "FechaHoraSalida" TIMESTAMP(3),
    "Modalidad" TEXT NOT NULL,
    "LatIngreso" DOUBLE PRECISION NOT NULL,
    "LonIngreso" DOUBLE PRECISION NOT NULL,
    "LatSalida" DOUBLE PRECISION,
    "LonSalida" DOUBLE PRECISION,
    "EstadoPuntualidad" TEXT NOT NULL,
    "IdUsuario" INTEGER NOT NULL,
    "IdUbicacion" INTEGER NOT NULL,

    CONSTRAINT "Asistencia_pkey" PRIMARY KEY ("IdAsistencia")
);

-- CreateTable
CREATE TABLE "Ausencia" (
    "IdAusencia" SERIAL NOT NULL,
    "FechaSolicitud" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "FechaAusencia" DATE NOT NULL,
    "HoraInicio" TIME NOT NULL,
    "HoraFin" TIME NOT NULL,
    "TotalHoras" DOUBLE PRECISION NOT NULL,
    "Motivo" TEXT NOT NULL,
    "TipoAusencia" TEXT NOT NULL,
    "EstadoAprobacion" TEXT NOT NULL DEFAULT 'Pendiente',
    "MotivoRechazo" TEXT,
    "IdUsuario" INTEGER NOT NULL,
    "IdAprobador" INTEGER,

    CONSTRAINT "Ausencia_pkey" PRIMARY KEY ("IdAusencia")
);

-- CreateIndex
CREATE UNIQUE INDEX "Rol_NombreRol_key" ON "Rol"("NombreRol");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_CorreoInstitucional_key" ON "Usuario"("CorreoInstitucional");

-- CreateIndex
CREATE UNIQUE INDEX "Ubicacion_CodigoUbicacion_key" ON "Ubicacion"("CodigoUbicacion");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_IdRol_fkey" FOREIGN KEY ("IdRol") REFERENCES "Rol"("IdRol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_IdHorario_fkey" FOREIGN KEY ("IdHorario") REFERENCES "Horario"("IdHorario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_IdJefeDirecto_fkey" FOREIGN KEY ("IdJefeDirecto") REFERENCES "Usuario"("IdUsuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_IdUsuario_fkey" FOREIGN KEY ("IdUsuario") REFERENCES "Usuario"("IdUsuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_IdUbicacion_fkey" FOREIGN KEY ("IdUbicacion") REFERENCES "Ubicacion"("IdUbicacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ausencia" ADD CONSTRAINT "Ausencia_IdUsuario_fkey" FOREIGN KEY ("IdUsuario") REFERENCES "Usuario"("IdUsuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ausencia" ADD CONSTRAINT "Ausencia_IdAprobador_fkey" FOREIGN KEY ("IdAprobador") REFERENCES "Usuario"("IdUsuario") ON DELETE SET NULL ON UPDATE CASCADE;
