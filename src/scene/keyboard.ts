export function watchKeys(
  target: Window,
  keys: Set<string>,
  ignore: (event: KeyboardEvent) => boolean,
  onDown: (event: KeyboardEvent) => void,
) {
  const down = (event: KeyboardEvent) => {
    if (ignore(event)) return
    keys.add(event.code)
    onDown(event)
  }
  const up = (event: KeyboardEvent) => keys.delete(event.code)
  const clear = () => keys.clear()
  target.addEventListener('keydown', down)
  target.addEventListener('keyup', up)
  target.addEventListener('blur', clear)
  return () => {
    target.removeEventListener('keydown', down)
    target.removeEventListener('keyup', up)
    target.removeEventListener('blur', clear)
    clear()
  }
}
