package com.quintessence.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BackgroundTask")
public class BackgroundTaskPlugin extends Plugin {

    @PluginMethod
    public void startTask(PluginCall call) {
        try {
            if (!canStartForegroundTask()) {
                JSObject result = new JSObject();
                result.put("ok", false);
                result.put("reason", "notification_permission_missing");
                call.resolve(result);
                return;
            }

            String title = call.getString("title", "任务运行中");
            String text = call.getString("text", "正在执行研究任务，请尽量保持应用可用。");
            startServiceIntent(buildIntent(BackgroundTaskService.ACTION_START, title, text), true);

            JSObject result = new JSObject();
            result.put("ok", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("启动后台任务失败: " + error.getMessage(), error);
        }
    }

    @PluginMethod
    public void updateTask(PluginCall call) {
        try {
            if (!canStartForegroundTask()) {
                JSObject result = new JSObject();
                result.put("ok", false);
                result.put("reason", "notification_permission_missing");
                call.resolve(result);
                return;
            }

            String title = call.getString("title", "任务运行中");
            String text = call.getString("text", "正在执行研究任务，请尽量保持应用可用。");
            startServiceIntent(buildIntent(BackgroundTaskService.ACTION_UPDATE, title, text), false);

            JSObject result = new JSObject();
            result.put("ok", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("更新后台任务失败: " + error.getMessage(), error);
        }
    }

    @PluginMethod
    public void stopTask(PluginCall call) {
        try {
            startServiceIntent(buildIntent(BackgroundTaskService.ACTION_STOP, "", ""), false);

            JSObject result = new JSObject();
            result.put("ok", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("停止后台任务失败: " + error.getMessage(), error);
        }
    }

    private Intent buildIntent(String action, String title, String text) {
        Intent intent = new Intent(getContext(), BackgroundTaskService.class);
        intent.setAction(action);
        intent.putExtra(BackgroundTaskService.EXTRA_TITLE, title);
        intent.putExtra(BackgroundTaskService.EXTRA_TEXT, text);
        return intent;
    }

    private void startServiceIntent(Intent intent, boolean foreground) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && foreground) {
            ContextCompat.startForegroundService(getContext(), intent);
            return;
        }
        getContext().startService(intent);
    }

    private boolean canStartForegroundTask() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return true;
        }

        return ContextCompat.checkSelfPermission(
            getContext(),
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED;
    }
}
