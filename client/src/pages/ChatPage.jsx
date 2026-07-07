// ======================
// ChatPage.jsx
// ======================

import {
  useEffect,
  useRef,
  useState,
} from "react";

import API from "../services/api";

import { socket }
  from "../services/socket";

function ChatPage() {

  const [user, setUser] =
    useState(null);

  const [search, setSearch] =
    useState("");

  const [
    searchResult,
    setSearchResult,
  ] = useState([]);

  const [chats, setChats] =
    useState([]);

  const [
    selectedChat,
    setSelectedChat,
  ] = useState(null);

  const [messages, setMessages] =
    useState([]);

  const [
    newMessage,
    setNewMessage,
  ] = useState("");

  const [
    socketConnected,
    setSocketConnected,
  ] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [
    selectedFile,
    setSelectedFile,
  ] = useState(null);

  const [typing, setTyping] =
    useState(false);

  const [isTyping, setIsTyping] =
    useState(false);

  const messagesEndRef =
    useRef(null);

  const typingTimeoutRef =
    useRef(null);

  // ======================
  // LOAD USER
  // ======================

  useEffect(() => {

    const loggedUser = JSON.parse(
      localStorage.getItem(
        "userInfo"
      )
    );

    if (!loggedUser) {

      window.location.href = "/";

      return;
    }

    setUser(loggedUser);

    fetchChats();

    socket.emit(
      "setup",
      loggedUser
    );

    socket.on(
      "connected",
      () => {

        setSocketConnected(true);
      }
    );

  }, []);

  // ======================
  // SOCKET EVENTS
  // ======================

  useEffect(() => {

    socket.off(
      "message received"
    );

    socket.on(
      "message received",
      (
        newMessageReceived
      ) => {

        if (
          selectedChat &&
          selectedChat._id ===
            newMessageReceived.chat
              ._id
        ) {

          setMessages((prev) => [
            ...prev,
            newMessageReceived,
          ]);

          markAsRead(
            newMessageReceived.chat
              ._id
          );
        }

        fetchChats();
      }
    );

    socket.off("typing");

    socket.off(
      "stop typing"
    );

    socket.on(
      "typing",
      () => {

        setIsTyping(true);
      }
    );

    socket.on(
      "stop typing",
      () => {

        setIsTyping(false);
      }
    );

    socket.off(
      "messages read"
    );

    socket.on(
      "messages read",
      (chatId) => {

        if (
          selectedChat?._id ===
          chatId
        ) {

          fetchMessages(chatId);
        }
      }
    );

    return () => {

      socket.off(
        "message received"
      );

      socket.off(
        "typing"
      );

      socket.off(
        "stop typing"
      );

      socket.off(
        "messages read"
      );
    };

  }, [selectedChat]);

  // ======================
  // AUTO SCROLL
  // ======================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView(
      {
        behavior: "smooth",
      }
    );

  }, [messages, isTyping]);

  // ======================
  // FETCH CHATS
  // ======================

  const fetchChats =
    async () => {

      try {

        const { data } =
          await API.get("/chat");

        setChats(data);

      } catch (error) {

        console.log(error);
      }
    };

  // ======================
  // SEARCH USERS
  // ======================

  const searchUsers =
    async (query) => {

      setSearch(query);

      if (!query) {

        setSearchResult([]);

        return;
      }

      try {

        const { data } =
          await API.get(
            `/users?search=${query}`
          );

        setSearchResult(data);

      } catch (error) {

        console.log(error);
      }
    };

  // ======================
  // ACCESS CHAT
  // ======================

  const accessChat =
    async (userId) => {

      try {

        const { data } =
          await API.post(
            "/chat",
            {
              userId,
            }
          );

        setSelectedChat(data);

        socket.emit(
          "join chat",
          data._id
        );

        await fetchMessages(
          data._id
        );

        markAsRead(data._id);

      } catch (error) {

        console.log(error);
      }
    };

  // ======================
  // FETCH MESSAGES
  // ======================

  const fetchMessages =
    async (chatId) => {

      try {

        const { data } =
          await API.get(
            `/message/${chatId}`
          );

        setMessages(data);

      } catch (error) {

        console.log(error);
      }
    };

  // ======================
  // MARK AS READ
  // ======================

  const markAsRead =
    async (chatId) => {

      try {

        await API.put(
          `/message/read/${chatId}`
        );

        socket.emit(
          "messages read",
          chatId
        );

      } catch (error) {

        console.log(error);
      }
    };

  // ======================
  // FILE UPLOAD
  // ======================

  const uploadFile = async (
    file
  ) => {

    try {

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const { data } =
        await API.post(
          "/message/upload",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          }
        );

      return data.fileUrl;

    } catch (error) {

      console.log(error);

      return "";
    }
  };

  // ======================
  // TYPING HANDLER
  // ======================

  const typingHandler = (
    e
  ) => {

    setNewMessage(
      e.target.value
    );

    if (
      !socketConnected ||
      !selectedChat
    ) return;

    if (!typing) {

      setTyping(true);

      socket.emit(
        "typing",
        selectedChat._id
      );
    }

    if (
      typingTimeoutRef.current
    ) {

      clearTimeout(
        typingTimeoutRef.current
      );
    }

    typingTimeoutRef.current =
      setTimeout(() => {

        socket.emit(
          "stop typing",
          selectedChat._id
        );

        setTyping(false);

      }, 2000);
  };

  // ======================
  // SEND MESSAGE
  // ======================

  const sendMessage =
    async () => {

      if (
        !newMessage.trim() &&
        !selectedFile
      ) return;

      try {

        socket.emit(
          "stop typing",
          selectedChat._id
        );

        setLoading(true);

        let fileUrl = "";
        let fileType = "";

        if (selectedFile) {

          fileUrl =
            await uploadFile(
              selectedFile
            );

          fileType =
            selectedFile.type;
        }

        const { data } =
          await API.post(
            "/message",
            {
              content:
                newMessage,
              chatId:
                selectedChat._id,
              fileUrl,
              fileType,
            }
          );

        setMessages((prev) => [
          ...prev,
          data,
        ]);

        socket.emit(
          "new message",
          data
        );

        fetchChats();

        setNewMessage("");

        setSelectedFile(null);

        setTyping(false);

        clearTimeout(
          typingTimeoutRef.current
        );

        setLoading(false);

      } catch (error) {

        console.log(error);

        setLoading(false);
      }
    };

  // ======================
  // LOGOUT
  // ======================

  const logoutHandler =
    () => {

      localStorage.removeItem(
        "userInfo"
      );

      window.location.href = "/";
    };

  return (

    <div className="h-screen bg-gray-950 flex overflow-hidden">

      {/* SIDEBAR */}

      <div className="w-full md:w-[30%] bg-gray-900 border-r border-gray-800 flex flex-col">

        {/* HEADER */}

        <div className="p-5 border-b border-gray-800">

          <h1 className="text-white text-2xl font-bold">
            Chats
          </h1>

          <p className="text-green-500 text-sm mt-1">

            {socketConnected
              ? "Socket Connected"
              : "Connecting..."}

          </p>

        </div>

        {/* SEARCH */}

        <div className="p-4 border-b border-gray-800">

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) =>
              searchUsers(
                e.target.value
              )
            }
            className="w-full p-3 rounded-xl bg-gray-800 text-white outline-none"
          />

        </div>

        {/* CHAT LIST */}

        <div className="flex-1 overflow-y-auto">

          {search.length > 0
            ? searchResult.map(
                (u) => (

                  <div
                    key={u._id}
                    onClick={() =>
                      accessChat(
                        u._id
                      )
                    }
                    className="p-4 border-b border-gray-800 hover:bg-gray-800 cursor-pointer"
                  >

                    <h2 className="text-white font-semibold">
                      {u.name}
                    </h2>

                    <p className="text-gray-400 text-sm">
                      {u.email}
                    </p>

                  </div>
                )
              )
            : chats.map(
                (chat) => {

                  const otherUser =
                    chat.users.find(
                      (u) =>
                        u._id !==
                        user?._id
                    );

                  return (

                    <div
                      key={chat._id}
                      onClick={() => {

                        setSelectedChat(
                          chat
                        );

                        socket.emit(
                          "join chat",
                          chat._id
                        );

                        fetchMessages(
                          chat._id
                        );

                        markAsRead(
                          chat._id
                        );
                      }}
                      className={`p-4 border-b border-gray-800 cursor-pointer ${
                        selectedChat?._id ===
                        chat._id
                          ? "bg-blue-600"
                          : "hover:bg-gray-800"
                      }`}
                    >

                      <h2 className="text-white font-semibold">
                        {
                          otherUser?.name
                        }
                      </h2>

                      <p className="text-gray-400 text-sm truncate">

                        {chat
                          .latestMessage
                          ?.content ||
                          "Start conversation"}

                      </p>

                    </div>
                  );
                }
              )}

        </div>

      </div>

      {/* CHAT AREA */}

      <div className="hidden md:flex flex-1 flex-col">

        {/* TOPBAR */}

        <div className="h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">

          <h1 className="text-white text-2xl font-bold">

            {selectedChat
              ? selectedChat.users.find(
                  (u) =>
                    u._id !==
                    user?._id
                )?.name
              : `Welcome ${user?.name}`}

          </h1>

          <button
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            onClick={
              logoutHandler
            }
          >
            Logout
          </button>

        </div>

        {/* MESSAGES */}

        <div className="flex-1 overflow-y-auto p-6 space-y-4">

          {!selectedChat ? (

            <div className="h-full flex justify-center items-center">

              <h1 className="text-gray-500 text-3xl">
                Select User To Start Chat
              </h1>

            </div>

          ) : (

            <>
              {messages.map(
                (msg) => (

                  <div
                    key={msg._id}
                    className={`flex ${
                      msg.sender._id ===
                      user?._id
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                    <div
                      className={`px-4 py-3 rounded-2xl max-w-xs break-words ${
                        msg.sender._id ===
                        user?._id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-800 text-white"
                      }`}
                    >

                      {/* TEXT */}

                      {msg.content && (
                        <p>
                          {msg.content}
                        </p>
                      )}

                      {/* IMAGE */}

                      {msg.fileUrl &&
                        msg.fileType?.startsWith(
                          "image"
                        ) && (

                        <img
                          src={msg.fileUrl}
                          alt="chat-img"
                          className="mt-2 rounded-lg w-full max-w-[220px]"
                        />
                      )}

                      {/* VIDEO */}

                      {msg.fileUrl &&
                        msg.fileType?.startsWith(
                          "video"
                        ) && (

                        <video
                          controls
                          className="mt-2 rounded-lg w-full max-w-[250px]"
                        >

                          <source
                            src={msg.fileUrl}
                          />

                        </video>
                      )}

                      {/* PDF */}

                      {msg.fileUrl &&
                        msg.fileType ===
                          "application/pdf" && (

                        <div className="mt-2 bg-gray-700 p-4 rounded-lg">

                          <p className="text-white mb-2">
                            📄 PDF File
                          </p>

                          <a
                            href={msg.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-300 underline"
                          >
                            Open PDF
                          </a>

                        </div>
                      )}

                      {/* SEEN / DELIVERED */}

                      {msg.sender._id ===
                        user?._id && (

                        <p className="
                          text-xs
                          text-right
                          mt-1
                          text-gray-200
                        ">

                          {msg.readBy
                            ?.length > 1
                            ? "Seen"
                            : "Delivered"}

                        </p>
                      )}

                    </div>

                  </div>
                )
              )}

              {/* TYPING */}

              {isTyping && (

                <p className="text-gray-400">
                  typing...
                </p>
              )}
            </>
          )}

          <div
            ref={
              messagesEndRef
            }
          />

        </div>

        {/* INPUT */}

        {selectedChat && (

          <div className="p-4 bg-gray-900 border-t border-gray-800">

            {selectedFile && (

              <div className="text-white text-sm mb-2">

                Selected:
                {" "}
                {
                  selectedFile.name
                }

              </div>
            )}

            <div className="flex gap-3">

              {/* FILE BUTTON */}

              <label className="bg-gray-800 px-4 rounded-xl flex items-center cursor-pointer text-white">

                📎

                <input
                  type="file"
                  hidden
                  accept="image/*,video/*,.pdf"
                  onChange={(e) =>
                    setSelectedFile(
                      e.target.files[0]
                    )
                  }
                />

              </label>

              {/* INPUT */}

              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={
                  typingHandler
                }
                onKeyDown={(e) => {

                  if (
                    e.key ===
                    "Enter"
                  ) {

                    sendMessage();
                  }
                }}
                className="flex-1 bg-gray-800 text-white p-4 rounded-xl outline-none"
              />

              {/* SEND */}

              <button
                onClick={
                  sendMessage
                }
                disabled={
                  loading
                }
                className="bg-blue-600 hover:bg-blue-700 px-6 rounded-xl text-white"
              >

                {loading
                  ? "Sending..."
                  : "Send"}

              </button>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default ChatPage;