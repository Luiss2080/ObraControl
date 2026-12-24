import { NOMBRE_ROL, puede, validarClave, validarUsuario } from '../roles';
import { validarMonto, validarNombre } from '../validacion';

describe('formularios', () => {
  it('nombre obligatorio', () => {
    expect(validarNombre('')).toBe('Completa este campo');
    expect(validarNombre('A')).toBe('Usa al menos 2 caracteres');
    expect(validarNombre('Ana Rojas')).toBeNull();
  });

  it('monto mayor a cero (RB-02)', () => {
    expect(validarMonto('')).toEqual({ error: 'Completa este campo' });
    expect(validarMonto('0')).toEqual({ error: 'El monto tiene que ser mayor a cero' });
    expect(validarMonto('x')).toEqual({ error: 'Escribe un número, por ejemplo 25,50' });
    expect(validarMonto('25,5')).toEqual({ valor: 25.5 });
  });
});

describe('roles', () => {
  it('el responsable hace todo; el capataz carga gastos, avances y arma el reporte', () => {
    expect(puede('responsable', 'borrar_obra')).toBe(true);
    expect(puede('responsable', 'editar_rubro')).toBe(true);
    expect(puede('capataz', 'registrar_gasto')).toBe(true);
    expect(puede('capataz', 'registrar_avance')).toBe(true);
    expect(puede('capataz', 'reporte')).toBe(true);
    expect(puede('capataz', 'borrar_gasto')).toBe(false);
    expect(puede('capataz', 'editar_rubro')).toBe(false);
    expect(puede('capataz', 'ver_reportes')).toBe(false);
    expect(puede(null, 'registrar_gasto')).toBe(false);
    expect(NOMBRE_ROL.responsable).toBe('Responsable de obra');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('cotiza123')).toBeNull();
  });
});
