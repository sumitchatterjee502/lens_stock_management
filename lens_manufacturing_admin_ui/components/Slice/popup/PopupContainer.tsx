const PopupContainer = ({ children }: { children: React.ReactNode }) => {
    return (
        <>
            <div className="fixed inset-0 bg-[#6783914d] flex items-center justify-center z-50 p-4">
            <div 
                className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >
                {children}
            </div>
            </div>
        </>
    )
}

export default PopupContainer;