"use client"

import React, { useState, useEffect } from 'react'
import { useDataMigration } from '@/lib/data-migration'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'

interface MigrationComponentProps {
  onComplete?: () => void
}

export function DataMigrationComponent({ onComplete }: MigrationComponentProps) {
  const { migrateData, hasLocalData, getDataSummary, downloadBackup } = useDataMigration()
  
  const [isChecking, setIsChecking] = useState(true)
  const [isMigrating, setIsMigrating] = useState(false)
  const [migrationComplete, setMigrationComplete] = useState(false)
  const [migrationResult, setMigrationResult] = useState<any>(null)
  const [dataInfo, setDataInfo] = useState<any>(null)

  useEffect(() => {
    // Check if there's local data to migrate
    const checkLocalData = async () => {
      const hasData = hasLocalData()
      
      if (hasData) {
        const info = getDataSummary()
        setDataInfo(info)
      }
      
      setIsChecking(false)
    }

    checkLocalData()
  }, [])

  const handleMigrate = async () => {
    setIsMigrating(true)
    
    try {
      const result = await migrateData()
      setMigrationResult(result)
      setMigrationComplete(true)
      
      if (result.success && onComplete) {
        onComplete()
      }
    } catch (error) {
      setMigrationResult({
        success: false,
        errors: [`Migration failed: ${error}`]
      })
      setMigrationComplete(true)
    } finally {
      setIsMigrating(false)
    }
  }

  const handleDownloadBackup = () => {
    downloadBackup()
  }

  if (isChecking) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Checking for Local Data...</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={50} className="w-full" />
        </CardContent>
      </Card>
    )
  }

  // No local data found
  if (!dataInfo?.hasUser && !dataInfo?.hasMoods) {
    return null
  }

  // Migration completed
  if (migrationComplete) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Migration Complete</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {migrationResult?.success ? (
            <Alert>
              <AlertDescription>
                ✅ Successfully migrated your data to the cloud!
                {migrationResult.migratedUser && <br />}
                {migrationResult.migratedUser && "• Profile data migrated"}
                {migrationResult.migratedMoods > 0 && <br />}
                {migrationResult.migratedMoods > 0 && `• ${migrationResult.migratedMoods} mood entries migrated`}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <AlertDescription>
                ❌ Migration encountered errors:
                <ul className="mt-2 list-disc list-inside">
                  {migrationResult?.errors?.map((error: string, index: number) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
          
          <Button 
            onClick={() => window.location.reload()} 
            className="w-full"
          >
            Continue to App
          </Button>
        </CardContent>
      </Card>
    )
  }

  // Show migration prompt
  return (
    <Card>
      <CardHeader>
        <CardTitle>🔄 Data Migration Available</CardTitle>
        <CardDescription>
          We found existing data on your device that can be migrated to your cloud account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium mb-2">Found Data:</h4>
          <ul className="text-sm space-y-1">
            {dataInfo?.hasUser && (
              <li>• User profile ({dataInfo.userEmail})</li>
            )}
            {dataInfo?.hasMoods && (
              <li>• {dataInfo.moodCount} mood entries</li>
            )}
          </ul>
        </div>

        <Alert>
          <AlertDescription>
            <strong>Important:</strong> This will move your local data to your cloud account. 
            Your local data will be cleared after successful migration.
          </AlertDescription>
        </Alert>

        {isMigrating ? (
          <div className="space-y-2">
            <Progress value={75} className="w-full" />
            <p className="text-sm text-center text-muted-foreground">
              Migrating your data... Please wait.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Button 
              onClick={handleMigrate} 
              className="w-full"
              disabled={isMigrating}
            >
              Migrate Data to Cloud
            </Button>
            
            <Button 
              onClick={handleDownloadBackup} 
              variant="outline" 
              className="w-full"
              disabled={isMigrating}
            >
              Download Backup First
            </Button>
            
            <Button 
              onClick={onComplete} 
              variant="ghost" 
              className="w-full"
              disabled={isMigrating}
            >
              Skip Migration (Keep Local Data)
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}