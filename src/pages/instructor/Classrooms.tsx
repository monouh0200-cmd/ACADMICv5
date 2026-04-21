import { useEffect } from 'react'

export default function InstructorClassrooms() {
  useEffect(() => {
    // 1. Alert ظاهر فوراً
    alert('✅ Component LOADED! If you see this, the route works.')
    
    // 2. كتابة في الـ Console
    console.log('🚨 CLASSROOMS COMPONENT EXECUTED! 🚨')
    
    // 3. تغيير عنوان الصفحة عشان تتأكد
    document.title = '✅ CLASSROOMS LOADED ✅'
  }, [])

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        textAlign: 'center',
        maxWidth: '500px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{ color: '#ee5a24', fontSize: '32px', margin: '0 0 20px' }}>
          🎉 SUCCESS! 🎉
        </h1>
        <p style={{ fontSize: '18px', color: '#333', margin: '0 0 10px' }}>
          ملف <code>Classrooms.tsx</code> شغال تمام!
        </p>
        <p style={{ fontSize: '14px', color: '#666' }}>
          لو شايف الشاشة دي → المسار صحيح والكود بيتنفذ.<br/>
          لو مش شايفها → المشكلة في <code>App.tsx</code> أو الكاش.
        </p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            marginTop: '20px',
            padding: '12px 30px',
            background: '#ee5a24',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          ↻ Refresh Page
        </button>
      </div>
    </div>
  )
}