export const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div style={{background:'white',padding:'16px',border:'1px solid #ccc',borderRadius:'12px',boxShadow:'0 4px 12px rgba(0,0,0,0.15)',fontSize:'16px'}}>
        <p style={{fontWeight:'bold',margin:0,fontSize:'18px'}}>{data.date} at {data.time}</p>
        <p style={{fontSize:'14px',color:'#666',margin:'6px 0'}}>{data.isNight ? 'Night-time' : 'Daytime'}</p>
        <p style={{margin:'4px 0'}}><span style={{color:'#ef4444',fontWeight:600}}>Systolic:</span> {data.sbp} mmHg</p>
        <p style={{margin:'4px 0'}}><span style={{color:'#3b82f6',fontWeight:600}}>Diastolic:</span> {data.dbp} mmHg</p>
        <p style={{margin:'4px 0'}}><span style={{color:'#a855f7',fontWeight:600}}>Heart Rate:</span> {data.hr} bpm</p>
      </div>
    )
  }
  return null
}
