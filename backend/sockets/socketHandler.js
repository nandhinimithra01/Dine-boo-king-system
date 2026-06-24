const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('joinRestaurant', ({ restaurantId }) => {
      socket.join(restaurantId);
      console.log(`Socket ${socket.id} joined restaurant room: ${restaurantId}`);
    });

    socket.on('leaveRestaurant', ({ restaurantId }) => {
      socket.leave(restaurantId);
      console.log(`Socket ${socket.id} left restaurant room: ${restaurantId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
