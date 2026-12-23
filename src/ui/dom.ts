export const get = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E

/** Make an element with some text and add it to its parent. */
export function append<K extends keyof HTMLElementTagNameMap>(parent: Element, tag: K, className = '', text = '') {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text) element.textContent = text
  parent.append(element)
  return element
}
