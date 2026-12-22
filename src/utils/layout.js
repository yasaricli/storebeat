// The boxes in the saved order. New ones (an app added later) go where the default puts them, gone ones are ignored.
export function orderBoxes(ids, saved = []) {
  const order = saved.filter((id) => ids.includes(id));
  ids.forEach((id, i) => {
    if (!order.includes(id)) order.splice(i, 0, id);
  });
  return order;
}

export function moveBox(order, id, index) {
  const next = order.filter((x) => x !== id);
  next.splice(index, 0, id);
  return next;
}
