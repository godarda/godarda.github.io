(() => {
    const swipeThreshold = 24;

    const bindSwipe = (element, onSwipe) => {
        let start = null;

        element.addEventListener('pointerdown', event => {
            if (event.pointerType !== 'touch' || start) return;
            start = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
        });

        element.addEventListener('pointerup', event => {
            if (!start || event.pointerId !== start.pointerId) return;

            const deltaX = event.clientX - start.x;
            const deltaY = event.clientY - start.y;
            start = null;
            if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < swipeThreshold) return;

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                onSwipe(deltaX > 0 ? 'right' : 'left');
            } else {
                onSwipe(deltaY > 0 ? 'down' : 'up');
            }
        });

        element.addEventListener('pointercancel', event => {
            if (start && event.pointerId === start.pointerId) start = null;
        });
    };

    window.GoDardaGameTouch = Object.freeze({ bindSwipe });
})();
