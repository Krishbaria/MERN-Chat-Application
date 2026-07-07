function Message({ text, own }) {
  return (
    <div
      style={{
        textAlign: own ? "right" : "left",
        margin: "10px",
      }}
    >
      <span>{text}</span>
    </div>
  );
}

export default Message;