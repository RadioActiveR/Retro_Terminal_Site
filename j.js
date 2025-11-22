window.$ = (selector) => {
  const elements = typeof selector === "string"
    ? document.querySelectorAll(selector)
    : [selector];

  return {
    elements,

    on(event, handler) {
      elements.forEach(el => el.addEventListener(event, handler));
      return this;
    },

    addClass(className) {
      elements.forEach(el => el.classList.add(className));
      return this;
    },

    removeClass(className) {
      elements.forEach(el => el.classList.remove(className));
      return this;
    },

    text(value) {
      if (value === undefined) {
        return elements[0]?.textContent || "";
      } else {
        elements.forEach(el => (el.textContent = value));
        return this;
      }
    },

    html(value) {
      if (value === undefined) {
        return elements[0]?.innerHTML || "";
      } else {
        elements.forEach(el => (el.innerHTML = value));
        return this;
      }
    },

    append(child) {
      elements.forEach(el => {
        if (typeof child === "string") {
          el.insertAdjacentHTML("beforeend", child);
        } else if (child instanceof HTMLElement) {
          el.appendChild(child);
        }
      });
      return this;
    },

    hasClass(className) {
      return elements[0]?.classList.contains(className);
    }
  };
};
