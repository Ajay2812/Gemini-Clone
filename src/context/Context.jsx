import { createContext, useState } from "react";
import run from "../config/gemini";

export const Context = createContext();

export default function ContextProvider(props) {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompts, setPrevPrompts] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resutlData, setResultData] = useState("");

  const [chatSessions, setChatSessions] = useState([
    { id: Date.now(), title: "New Chat", messages: [] }
  ]);

  const [activeChatId, setActiveChatId] = useState(chatSessions[0].id);

  const newChat = () => {
    const newChat = {
      id: Date.now(),
      title: "New Chat",
      messages: []
    };
    setChatSessions((prev) => [...prev, newChat]);
    setActiveChatId(newChat.id);
    setLoading(false);
    setShowResult(false);
  };

  const onSent = async (prompt) => {
    setResultData("");
    setLoading(true);
    setShowResult(true);

    let response;
    let questionText = prompt;

    if (prompt !== undefined) {
      response = await run(prompt);
      setRecentPrompt(prompt);
    } else {
      setPrevPrompts((prev) => [...prev, input]);
      setRecentPrompt(input);
      response = await run(input);
      questionText = input;
    }

    let newResponse2 = response;

    setChatSessions((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              title:
                chat.messages.length === 0
                  ? questionText.slice(0, 18)
                  : chat.title,
              messages: [
                ...chat.messages,
                { question: questionText, answer: newResponse2 }
              ]
            }
          : chat
      )
    );

    setResultData(newResponse2);
    setLoading(false); 
    setInput("");
  };

  const contextValue = {
    prevPrompts,
    setPrevPrompts,
    onSent,
    setRecentPrompt,
    recentPrompt,
    showResult,
    loading,
    resutlData,
    input,
    setInput,
    newChat,
    chatSessions,
    activeChatId,
    setActiveChatId
  };

  return (
    <Context.Provider value={contextValue}>
      {props.children}
    </Context.Provider>
  );
}
