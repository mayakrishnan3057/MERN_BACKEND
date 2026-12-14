
import React from 'react';
import Cards from './components/Cards';

const App = () => {
  return (
    <div className="flex gap-4 p-4">

      <Cards title="Student Details">
        <p>Name: Maya</p>
        <p>Course: React JS</p>
      </Cards>

      <Cards title="Class Timing">
        <p>12 PM to 2 PM</p>
      </Cards>

    </div>
  );
};

export default App;
