import { Lightbulb } from 'lucide-react'
import './ExampleQueries.css'

const examples = [
  {
    title: "Library Resources",
    query: "Find books and articles about Artificial Intelligence for my Computer Science course"
  },
  {
    title: "Project Status",
    query: "Check the status of my AI Ethics group project and show collaboration details"
  },
  {
    title: "History Assignment",
    query: "I need resources for my History assignment on the development of the Internet"
  },
  {
    title: "Physics Project",
    query: "Find resources about quantum computing and check my PHYS-305 project status"
  }
]

function ExampleQueries({ onSelectExample }) {
  return (
    <div className="card example-queries">
      <div className="example-header">
        <Lightbulb size={20} className="example-icon" />
        <h3 className="example-title">Sample Queries</h3>
      </div>

      <p className="example-description">
        Select a sample query to get started:
      </p>

      <div className="example-grid">
        {examples.map((example, index) => (
          <button
            key={index}
            className="example-card"
            onClick={() => onSelectExample(example.query)}
          >
            <h4 className="example-card-title">{example.title}</h4>
            <p className="example-card-text">{example.query}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ExampleQueries
