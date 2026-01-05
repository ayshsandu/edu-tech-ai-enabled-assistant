import { useState } from 'react'
import { CheckCircle, MapPin, Users, TrendingUp, Award, AlertTriangle, Clock, FileText } from 'lucide-react'
import './ResultsDisplay.css'

function ResultsDisplay({ results }) {
  const [selectedCourse, setSelectedCourse] = useState(null)

  console.log('Rendering ResultsDisplay with results:', results);
  // Extract data from results
  const resultsData = results.result || {}
  const courseRequirements = resultsData.course_requirements || {}
  const recommendedCourses = resultsData.recommended_courses || []
  const analysisSummary = resultsData.analysis_summary || ''
  const auditTrail = resultsData.audit_trail || []
  const getScoreColor = (score) => {
    if (score >= 0.8) return 'high'
    if (score >= 0.6) return 'medium'
    return 'low'
  }

  const getScoreLabel = (score) => {
    if (score >= 0.8) return 'Excellent Match'
    if (score >= 0.6) return 'Good Match'
    return 'Fair Match'
  }

  return (
    <div className="results-display fade-in">
      {/* Summary Card */}
      <div className="card summary-card">
        <div className="summary-header">
          <CheckCircle size={24} className="summary-icon" />
          <div>
            <h2 className="summary-title">Analysis Complete</h2>
            <p className="summary-subtitle">
              Found {recommendedCourses.length} recommended courses
            </p>
          </div>
        </div>

        {/* Course Requirements */}
        {Object.keys(courseRequirements).length > 0 && (
          <div className="course-requirements">
            <h3 className="section-title">Course Requirements</h3>
            <div className="requirements-grid">
              {courseRequirements.subject && (
                <div className="requirement-item">
                  <span className="requirement-label">Subject:</span>
                  <span className="requirement-value">{courseRequirements.subject}</span>
                </div>
              )}
              {courseRequirements.level && (
                <div className="requirement-item">
                  <span className="requirement-label">Level:</span>
                  <span className="requirement-value">{courseRequirements.level}</span>
                </div>
              )}
              {courseRequirements.target_students && (
                <div className="requirement-item">
                  <span className="requirement-label">Target Students:</span>
                  <span className="requirement-value">{courseRequirements.target_students}</span>
                </div>
              )}
              {courseRequirements.geographic_preferences && (
                <div className="requirement-item">
                  <span className="requirement-label">Location Preferences:</span>
                  <span className="requirement-value">
                    {courseRequirements.geographic_preferences.join(', ')}
                  </span>
                </div>
              )}
              {courseRequirements.subject_area && (
                <div className="requirement-item">
                  <span className="requirement-label">Subject Area:</span>
                  <span className="requirement-value">{courseRequirements.subject_area}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analysis Summary */}
        {analysisSummary && (
          <div className="analysis-summary">
            <h3 className="section-title">Analysis Summary</h3>
            <p className="summary-text">{analysisSummary}</p>
          </div>
        )}
      </div>

      {/* Recommended Courses */}
      <div className="courses-section">
        <h2 className="courses-title">Recommended Courses</h2>
        
        <div className="courses-grid">
          {recommendedCourses.map((course, index) => (
            <div key={index} className="card course-card">
              <div className="course-header">
                <div className="course-rank">#{course.rank}</div>
                <div className="course-info">
                  <h3 className="course-name">{course.course_name}</h3>
                  <p className="course-id">{course.course_id}</p>
                </div>
              </div>

              <div className="course-score">
                <div className="score-header">
                  <span className="score-label">Match Score</span>
                  <span className="score-value">{(course.score * 100).toFixed(0)}%</span>
                </div>
                <div className={`score-bar ${getScoreColor(course.score)}`}>
                  <div 
                    className="score-bar-fill"
                    style={{ width: `${course.score * 100}%` }}
                  ></div>
                </div>
                <span className={`score-badge badge-${getScoreColor(course.score)}`}>
                  {getScoreLabel(course.score)}
                </span>
              </div>

              <div className="course-reasoning">
                <p>{course.reasoning}</p>
              </div>

              {/* Key Strengths */}
              {course.key_strengths && course.key_strengths.length > 0 && (
                <div className="course-section">
                  <h4 className="section-subtitle">
                    <Award size={16} />
                    Key Strengths
                  </h4>
                  <ul className="strength-list">
                    {course.key_strengths.map((strength, idx) => (
                      <li key={idx}>{strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Concerns */}
              {course.concerns && course.concerns.length > 0 && (
                <div className="course-section">
                  <h4 className="section-subtitle concerns">
                    <AlertTriangle size={16} />
                    Considerations
                  </h4>
                  <ul className="concern-list">
                    {course.concerns.map((concern, idx) => (
                      <li key={idx}>{concern}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Student Pool */}
              {course.student_pool_match && (
                <div className="course-metrics">
                  <div className="metric-item">
                    <Users size={16} className="metric-icon" />
                    <div className="metric-content">
                      <span className="metric-label">Estimated Eligible</span>
                      <span className="metric-value">
                        {course.student_pool_match.estimated_eligible_students?.toLocaleString() || 'N/A'}
                      </span>
                    </div>
                  </div>
                  {course.student_pool_match.region && (
                    <div className="metric-item">
                      <MapPin size={16} className="metric-icon" />
                      <div className="metric-content">
                        <span className="metric-label">Region</span>
                        <span className="metric-value">{course.student_pool_match.region}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Course Performance */}
              {course.course_performance && (
                <div className="course-metrics">
                  <div className="metric-item">
                    <TrendingUp size={16} className="metric-icon" />
                    <div className="metric-content">
                      <span className="metric-label">Completion Rate</span>
                      <span className="metric-value">
                        {course.course_performance.avg_completion_rate?.toFixed(2) || 'N/A'}x
                      </span>
                    </div>
                  </div>
                  <div className="metric-item">
                    <CheckCircle size={16} className="metric-icon" />
                    <div className="metric-content">
                      <span className="metric-label">Student Satisfaction</span>
                      <span className="metric-value">
                        {((course.course_performance.satisfaction_rate || 0) * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="metric-item">
                    <FileText size={16} className="metric-icon" />
                    <div className="metric-content">
                      <span className="metric-label">Completed Courses</span>
                      <span className="metric-value">
                        {course.course_performance.completed_courses || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Trail */}
      {auditTrail && auditTrail.length > 0 && (
        <div className="card audit-trail">
          <div className="audit-header">
            <Clock size={20} />
            <h3 className="audit-title">Audit Trail</h3>
          </div>
          <div className="audit-list">
            {auditTrail.slice(0, 10).map((entry, index) => (
              <div key={index} className="audit-item">
                <div className="audit-timestamp">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </div>
                <div className="audit-content">
                  <div className="audit-node">{entry.node}</div>
                  <div className="audit-action">{entry.action}</div>
                  {entry.results_summary && (
                    <div className="audit-result">{entry.results_summary}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ResultsDisplay
