import { useState } from "react";

function Fruits() {

  const [fruits, setFruits] = useState([
    "Apple", "Mango", "Banana"
  ]);

  const [input, setInput] = useState("");

  const [editIndex, setEditIndex] = useState(null);


  // ADD AND UPDATE

  function handleSave() {

    if (!input.trim()) return;

    if (editIndex === null) {

      // Add operation

      setFruits(prev => [
        ...prev, input.trim()
      ]);

    } else {

      // Update operation

      setFruits(prev =>
        prev.map((fruit, index) =>
          index === editIndex
            ? input.trim()
            : fruit
        )
      );

    }

    setInput("");
    setEditIndex(null);
  }


  // EDIT

  function handleEdit(index) {

    setInput(fruits[index]);
    setEditIndex(index);

  }


  // DELETE

  function handleDelete(deleteIndex) {

    setFruits(prev =>
      prev.filter((fruit, index) =>
        index !== deleteIndex
      )
    );

    // Maintain the correct editing index

    if (editIndex === deleteIndex) {
      setInput("");
      setEditIndex(null);
    } else if (
      editIndex !== null &&
      deleteIndex < editIndex
    ) {
      setEditIndex(prev => prev - 1);
    }

  }


  return (

    <div>

      <h1>Fruit Management</h1>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter fruit name"
      />

      <button onClick={handleSave}>
        {editIndex === null ? "Add" : "Update"}
      </button>

      {fruits.map((fruit, index) => (

        <div key={index}>

          <span>{fruit}</span>

          <button onClick={() => handleEdit(index)}>
            Edit
          </button>

          <button onClick={() => handleDelete(index)}>
            Delete
          </button>

        </div>

      ))}

      <p>Total Fruits: {fruits.length}</p>

    </div>

  );
}

export default Fruits;