// ======================
// server.js
// ======================

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// ======================
// MIDDLEWARE
// ======================

app.use(cors());

app.use(express.json());

// ======================
// STATIC UPLOADS
// ======================

app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "uploads"
    ),
    {
      setHeaders: (
        res,
        filePath
      ) => {

        if (
          filePath.endsWith(
            ".pdf"
          )
        ) {

          res.setHeader(
            "Content-Type",
            "application/pdf"
          );
        }
      },
    }
  )
);

// ======================
// HOME ROUTE
// ======================

app.get("/", (req, res) => {

  res.status(200).send(`
    <html>
      <body style="background:black;color:white;font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;">
        <h1>API Running Successfully 🚀</h1>
      </body>
    </html>
  `);
});

// ======================
// DATABASE
// ======================

const connectDB =
  require("./config/db");

connectDB();

// ======================
// ROUTES
// ======================

const authRoutes =
  require("./routes/authRoutes");

const userRoutes =
  require("./routes/userRoutes");

const chatRoutes =
  require("./routes/chatRoutes");

const messageRoutes =
  require("./routes/messageRoutes");

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/chat",
  chatRoutes
);

app.use(
  "/api/message",
  messageRoutes
);

// ======================
// 404
// ======================

app.use((req, res) => {

  res.status(404).json({
    message: "Route Not Found",
  });
});

// ======================
// ERROR HANDLER
// ======================

app.use(
  (
    err,
    req,
    res,
    next
  ) => {

    console.log(err);

    res.status(500).json({
      message: "Server Error",
      error: err.message,
    });
  }
);

// ======================
// SERVER
// ======================

const PORT =
  process.env.PORT || 6000;

const server =
  app.listen(PORT, () => {

    console.log(
      `Server running on port ${PORT}`
    );
  });

// ======================
// SOCKET.IO
// ======================

const io = require("socket.io")(
  server,
  {
    pingTimeout: 60000,

    cors: {
      origin: "*",
    },
  }
);

// ======================
// SOCKET CONNECTION
// ======================

io.on(
  "connection",
  (socket) => {

    console.log(
      "User Connected"
    );

    socket.on(
      "setup",
      (userData) => {

        socket.join(
          userData._id
        );

        socket.emit(
          "connected"
        );
      }
    );

    socket.on(
      "join chat",
      (room) => {

        socket.join(room);
      }
    );

    socket.on(
      "typing",
      (room) => {

        socket
          .in(room)
          .emit("typing");
      }
    );

    socket.on(
      "stop typing",
      (room) => {

        socket
          .in(room)
          .emit(
            "stop typing"
          );
      }
    );

    socket.on(
      "messages read",
      (chatId) => {

        socket
          .in(chatId)
          .emit(
            "messages read",
            chatId
          );
      }
    );

    socket.on(
      "new message",
      (
        newMessageReceived
      ) => {

        const chat =
          newMessageReceived.chat;

        if (
          !chat.users
        ) return;

        chat.users.forEach(
          (user) => {

            if (
              user._id ==
              newMessageReceived
                .sender._id
            ) {
              return;
            }

            socket
              .in(user._id)
              .emit(
                "message received",
                newMessageReceived
              );
          }
        );
      }
    );

    socket.on(
      "disconnect",
      () => {

        console.log(
          "User Disconnected"
        );
      }
    );
  }
);