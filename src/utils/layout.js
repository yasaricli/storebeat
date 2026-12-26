// The boxes in the saved order. New ones (an app added later) go where the
// default puts them, gone ones are ignored.
export const orderBoxes = (ids, saved = []) => {
    const order = saved.filter((id) => ids.includes(id));

    ids.forEach((id, index) => {
        if (!order.includes(id)) order.splice(index, 0, id);
    });

    return order;
};

export const moveBox = (order, id, index) => {
    const next = order.filter((item) => item !== id);

    next.splice(index, 0, id);

    return next;
};
