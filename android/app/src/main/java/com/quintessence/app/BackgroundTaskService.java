package com.quintessence.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

public class BackgroundTaskService extends Service {
    public static final String ACTION_START = "com.quintessence.app.action.START";
    public static final String ACTION_UPDATE = "com.quintessence.app.action.UPDATE";
    public static final String ACTION_STOP = "com.quintessence.app.action.STOP";
    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_TEXT = "text";

    private static final String CHANNEL_ID = "quintessence_background_tasks";
    private static final int NOTIFICATION_ID = 1001;

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            String action = intent != null ? intent.getAction() : null;
            String title = intent != null ? intent.getStringExtra(EXTRA_TITLE) : "任务运行中";
            String text = intent != null ? intent.getStringExtra(EXTRA_TEXT) : "正在执行研究任务，请尽量保持应用可用。";

            if (ACTION_STOP.equals(action)) {
                stopForeground(STOP_FOREGROUND_REMOVE);
                stopSelf();
                return START_NOT_STICKY;
            }

            Notification notification = buildNotification(title, text);
            startForegroundCompat(notification);

            if (ACTION_UPDATE.equals(action)) {
                NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager != null) {
                    manager.notify(NOTIFICATION_ID, notification);
                }
            }

            return START_STICKY;
        } catch (Exception error) {
            stopSelf();
            return START_NOT_STICKY;
        }
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }

        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return;
        }

        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Quintessence 后台任务",
            NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("用于在研究任务执行期间保持前台通知。");
        manager.createNotificationChannel(channel);
    }

    private Notification buildNotification(String title, String text) {
        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(text)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .build();
    }

    private void startForegroundCompat(Notification notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceCompat.startForeground(
                this,
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            );
            return;
        }

        startForeground(NOTIFICATION_ID, notification);
    }
}
