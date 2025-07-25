// backend/models/empresa.model.js
const initEmpresa = require('./entities/empresa.entity');

function createEmpresaModel(sequelize) {
  const Empresa = initEmpresa(sequelize);

  // Método para obtener todas las empresas por dueño (siempre filtrado por seguridad)
  Empresa.getEmpresasByDueño = async (idDueño) => {
    // Validar que idDueño existe
    if (!idDueño) {
      throw new Error('idDueño es requerido');
    }

    return await Empresa.findAll({
      where: {
        activo: true,
        idDueño: idDueño
      },
      order: [['nombre', 'ASC']]
    });
  };

  // Método para obtener una empresa por ID filtrada por dueño
  Empresa.getEmpresaByIdByDueño = async (id, idDueño) => {
    if (!id || !idDueño) {
      throw new Error('ID y idDueño son requeridos');
    }

    return await Empresa.findOne({
      where: {
        id: id,
        idDueño: idDueño,
        activo: true
      }
    });
  };

  // Método para agregar una nueva empresa
  Empresa.agregarEmpresa = async (datosEmpresa) => {
    // Validar que los datos requeridos estén presentes
    if (!datosEmpresa.nombre) {
      throw new Error('Nombre y Activo son requeridos');
    }

    return await Empresa.create(datosEmpresa);
  };

  // Método para actualizar una empresa filtrada por dueño
  Empresa.actualizarEmpresaByDueño = async (id, datosActualizacion, idDueño) => {
    if (!id || !idDueño) {
      throw new Error('ID y idDueño son requeridos');
    }

    // Asegurar que no se puedan modificar campos de propiedad
    const datosLimpios = { ...datosActualizacion };
    delete datosLimpios.idDueño;
    delete datosLimpios.id;

    const [numActualizados] = await Empresa.update(datosLimpios, {
      where: {
        id: id,
        idDueño: idDueño,
        activo: true
      }
    });

    // Retornar el número de filas actualizadas y la empresa actualizada
    if (numActualizados > 0) {
      const empresaActualizada = await Empresa.findOne({
        where: {
          id: id,
          idDueño: idDueño
        }
      });
      return [numActualizados, empresaActualizada];
    }

    return [0, null];
  };

  // Método para eliminar una empresa (eliminación lógica)
  Empresa.eliminarEmpresaByDueño = async (id, idDueño) => {
    if (!id || !idDueño) {
      throw new Error('ID y idDueño son requeridos');
    }

    const resultado = await Empresa.update({ activo: false }, {
      where: {
        id: id,
        idDueño: idDueño,
        activo: true
      }
    });

    if (resultado[0] === 0) {
      throw new Error('Empresa no encontrada o no autorizada');
    }

    return { mensaje: 'Empresa eliminada correctamente' };
  };

  // Método para generar código de invitación
Empresa.generarInvitacion = async (userId) => {
  // Buscar la empresa donde el usuario autenticado es el dueño
  const empresa = await Empresa.findOne({
    where: {
      idDueño: userId,  // Comparar idDueño de la entidad con el userId del JWT
      activo: true
    }
  });

  if (!empresa) {
    throw new Error('No tienes una empresa registrada o no tienes permisos para generar invitaciones');
  }

  // Generar código de invitación de 6 dígitos
  const tokenInvitacion = Math.floor(100000 + Math.random() * 900000);

  // Actualizar la empresa con el nuevo token
  await Empresa.update(
    { tokenInvitacion },
    {
      where: {
        id: empresa.id,
        idDueño: userId  // Usar userId para la condición WHERE
      }
    }
  );

  return {
    tokenInvitacion,
    empresaId: empresa.id,
    empresaNombre: empresa.nombre
  };
};

// Método para aceptar invitación
Empresa.aceptarInvitacion = async (tokenInvitacion) => {
  if (!tokenInvitacion) {
    throw new Error('Token de invitación es requerido');
  }

  // Buscar la empresa por el token de invitación
  const empresa = await Empresa.findOne({
    where: {
      tokenInvitacion: tokenInvitacion,
      activo: true
    }
  });

  if (!empresa) {
    throw new Error('Token de invitación inválido o expirado');
  }

  return {
    empresaId: empresa.id,
    empresaNombre: empresa.nombre,
    idDueño: empresa.idDueño
  };
};

  return Empresa;
}

module.exports = createEmpresaModel;