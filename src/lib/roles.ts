/** Roles y permisos. El responsable de obra administra todo; el capataz registra gastos y avances. */
export type Rol = 'responsable' | 'capataz';

export type Accion =
  | 'registrar_gasto'
  | 'registrar_avance'
  | 'borrar_gasto'
  | 'editar_obra'
  | 'borrar_obra'
  | 'editar_rubro'
  | 'reporte'
  | 'ver_reportes'
  | 'configurar'
  | 'usuarios'
  | 'respaldo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  responsable: ['registrar_gasto', 'registrar_avance', 'borrar_gasto', 'editar_obra', 'borrar_obra', 'editar_rubro', 'reporte', 'ver_reportes', 'configurar', 'usuarios', 'respaldo'],
  capataz: ['registrar_gasto', 'registrar_avance', 'reporte'],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && (PERMISOS[rol] ?? []).includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { responsable: 'Responsable de obra', capataz: 'Capataz' };

export const esRol = (valor: string): valor is Rol => valor === 'responsable' || valor === 'capataz';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
