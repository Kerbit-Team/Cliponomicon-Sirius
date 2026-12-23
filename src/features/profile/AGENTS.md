# profile — notas

El perfil propio: nombre visible, biografía, avatar, contraseña y clip estrella. Requisito:
RF-05.1.

## Lo que ya está decidido

- **Borrar el nombre visible o la biografía es enviar `null`**, no una cadena vacía.
- **El avatar admite JPEG, PNG, GIF o WebP de hasta 2 MB**; se comprueba antes de enviar.
- **Una cuenta de SSO no cambia su contraseña aquí**: el backend responde 400, y la interfaz no
  ofrece el formulario.
- **El clip estrella se elige entre los clips propios**, y solo aparece a quien ha subido alguno.
- **La administración de usuarios no está aquí**: es del backoffice.

## Sin construir

Todo. El frontend anterior solo volcaba el JSON del perfil.

## Depende del backend

El avatar solo se sirve con la cabecera `Authorization`, así que no se puede pintar con
`<img src>`. `/auth/me` no trae `has_avatar` y `/users/{id}` sí. El clip estrella se
elige en `PUT /me/clipper/star-clip`.
