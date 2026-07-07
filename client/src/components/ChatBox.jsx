import Message from "./Message";

function ChatBox() {
  return (
    <div className="chatbox">

      <div className="messages">
        <Message text="Hello" own={false} />
        <Message text="Hi" own={true} />
      </div>

      <div className="input-area">
        <input type="text" placeholder="Type message..." />
        <button>Send</button>
      </div>

    </div>
  );
}

export default ChatBox;