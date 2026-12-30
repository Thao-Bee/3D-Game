using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    public static class ThuTy
    {
        const float F=1f/60f;
        // Design palette from the game's Kim element, not warm fire orange.
        static float4 Core=>new float4(Fx.Kim.Hot,0); static float4 Gold=>new float4(Fx.Kim.Body,0); static float4 Edge=>new float4(Fx.Kim.Dark,0);
        readonly struct Timing
        {
            public readonly int Ignite,Tension,Cinch,Scar,End,Recovery,Peak,Break,Recoil;
            public readonly float Reach;
            public Timing(MoveDef m){
                Tension=m.startup;Recovery=m.recovery;End=m.startup+m.active+m.recovery;
                Ignite=Tension-math.max(1,(int)math.round(m.startup/3f));
                Cinch=Tension+math.max(1,(int)math.round(m.active*.60f));Scar=math.max(Cinch+1,Tension+m.active-1);
                Reach=m.range;
                Peak=math.max(1,Recovery/12);Break=math.max(Peak+2,Recovery/6);Recoil=math.max(Break+3,Recovery/2);
            }
        }
        static VfxLayer Ribbon(Timing t,string name,int mode,int at,int finish,int count,int order,float bounds)
        {
            var a=Fx.Kim.Bolt(at*F,math.max(1,finish-at)*F,0,0,.01f,0,count,0,0);
            a.Name="thu-ty/"+name;a.P1.x=mode;a.P3.y=t.Reach;a.Bounds=bounds;a.Order=order;
            a.ColA=Core;a.ColB=Gold;a.ColC=Edge;a.P0=new float4(60,t.Ignite,t.Tension,t.Cinch);
            a.P2=new float4(t.Cinch,t.Scar,at,1);
            if(mode==7||mode==9){
                a.P0=new float4(60,t.Peak,t.Break,t.Recoil);
                a.P3.x=1;
            }
            return a;
        }
        static VfxLayer Glint(string name,int at,int finish,float size,float strength,bool steady=false)
        {
            var l=Fx.Kim.Star(at*F,math.max(1,finish-at)*F,new float3(0,1.14f,.07f),size,strength);
            l.Name="thu-ty/"+name;l.P3=new float4(steady?10:9,-.055f,2,1);l.UseTargetPoint=true;l.ColA=Core;l.ColB=Gold;l.ColC=Edge;l.Bounds=3;
            return l;
        }
        public static void Target(VfxRecipe r,MoveDef m)
        {
            if(m==null)return;var t=new Timing(m);
            r.Cast=new VfxCastSpec{
                TargetRange=t.Reach,FallbackDistance=t.Reach,HitRadius=2.6f,MarkerDamageBonus=.15f,SuppressDefaultHit=true,FramePrecise=true,
                FollowTarget=true,TargetLockTime=t.Scar*F,TargetPointOffset=new float3(0,1.14f,.07f),
                Endpoints=new EndpointSpec{MarkerStart=new float3(-1.5f,.15f,0),MarkerEnd=new float3(1.5f,.5f,0),Limit=EndpointSpec.Capacity,ConsumeOnHit=true},
                Gesture=new HandGestureSpec{Left=true,ArmEuler=new float3(-78,-12,-12),ForeEuler=new float3(-43,7,2),
                    PoseOtherArm=true,OtherArmEuler=new float3(18,0,43),OtherForeEuler=new float3(-19,0,12),OtherHandEuler=new float3(-38,0,22),
                    BlendIn=(t.Tension-t.Ignite)*F,CloseStart=F,CloseEnd=(t.Ignite+1)*F,ReleaseStart=(t.Scar+math.max(2,t.Recovery/3))*F,ReleaseEnd=(t.End-1)*F},
                HitVisual=new HitVisualSpec{Delay=(t.Scar-t.Tension+1)*F,InitialFlash=.10f,InitialFlinch=.56f,DelayedFlash=.20f,DelayedFlinch=.88f}
            };
            const int baseline=20;
            int max=baseline+EndpointSpec.Capacity;
            var silk=Ribbon(t,"silk",6,0,t.Cinch,max*2,27,22f);silk.EndpointCopies=2;silk.EndpointBaseCount=baseline*2;r.Add(silk);
            var sweep=Ribbon(t,"sweep",8,t.Tension+1,t.Cinch,max,25,22f);sweep.EndpointCopies=1;sweep.EndpointBaseCount=baseline;r.Add(sweep);
            // Three frame sharp compression point, follows the animated chest until cut.
            var point=Glint("compression-point",t.Cinch,t.Scar,.183f,1.08f,true);
            point.ResponseP2WPerEndpoint=.024f;r.Add(point);
            const int scarBase=18,shardBase=78;
            var scars=Ribbon(t,"scar",7,t.Scar,t.End-math.max(1,t.Recovery/5),scarBase+EndpointSpec.Capacity,30,9.7f);
            scars.UseTargetPoint=true;scars.ResponseBaseCount=scarBase;scars.ResponseCountPerEndpoint=1;scars.ResponseP3Z=true;r.Add(scars);
            var shards=Ribbon(t,"broken-silk",9,t.Scar,t.End-math.max(2,t.Recovery/4),shardBase+4*EndpointSpec.Capacity,31,11f);
            shards.UseTargetPoint=true;shards.ResponseBaseCount=shardBase;shards.ResponseCountPerEndpoint=4;shards.ResponseP3Z=true;r.Add(shards);
            // F21 flash, size peak F22; sharpened star without wide aura.
            var flare=Glint("release-star",t.Scar,t.Scar+math.max(2,t.Recovery/6),1.245f,1.44f);
            flare.ResponseP2WPerEndpoint=.020f;flare.Bounds=5;r.Add(flare);
            // Triggered by each resolved secondary victim; the main target already has the full cast.
            int offset=t.Scar-t.Tension+1;
            var secondary=new VfxRecipe(r.Id+"/additional-hit");
            secondary.Cast=new VfxCastSpec{FollowTarget=true,TargetLockTime=offset*F,TargetPointOffset=r.Cast.TargetPointOffset};
            var tiny=Ribbon(t,"additional-hit/scar",7,offset,offset+math.max(5,t.Recovery/2),1,30,3.5f);
            tiny.P3.x=.36f;tiny.UseTargetPoint=true;
            // A tiny floating-point guard, not a frame shift: secondary begins on the same F21 tick.
            tiny.Delay=math.max(0,tiny.Delay-.00002f);secondary.Add(tiny);
            var pin=Glint("additional-hit/glint",offset,offset+math.max(2,t.Recovery/6),.37f,1.2f);
            pin.Delay=math.max(0,pin.Delay-.00002f);secondary.Add(pin);r.Cast.SecondaryHit=secondary;
            var floor=Fx.Kim.Crack(t.Scar*F,(t.End-t.Scar)*F,0,3.85f,0,.012f);
            floor.Name="thu-ty/floor";floor.P0.x=7;floor.Order=8;floor.Opacity=1;floor.Bounds=4.1f;
            float tail=(t.End-t.Scar)*F;
            floor.P2=new float4(F,tail*.37f,tail*.79f,tail);floor.ColA=new float4(Fx.Kim.Body*1.27f,0);floor.ColB=new float4(Fx.Kim.Dark*.70f,0);floor.ColC=new float4(.016f,.012f,.008f,1);r.Add(floor);
            var chips=Fx.Kim.Burst(t.Scar*F,(t.End-t.Scar-3)*F,72,new float3(0,.06f,0),1.85f,.051f,5,18,3.8f);
            chips.Name="thu-ty/chips";chips.P0=new float4(2,1.42f,0,.20f);chips.P1=new float4(1.44f,3.8f,0,.8f);chips.P3=new float4(5,0,0,.6f);
            chips.ColA=new float4(Fx.Kim.Body*.82f,0);chips.ColB=new float4(Fx.Kim.Dark*.9f,0);chips.ColC=new float4(.085f,.065f,.035f,1f);chips.Soft=.035f;chips.Glow=.98f;chips.Bounds=3.5f;r.Add(chips);
            int dustAt=t.Scar+math.max(1,t.Recovery/9);
            var dust=Fx.Kim.Embers(dustAt*F,(t.End-dustAt)*F,390,new float3(0,.12f,0),1.94f,0);
            dust.Name="thu-ty/fall";dust.P0=new float4(6,1.94f,2.6f,.23f);dust.P1=new float4(0,-2.8f,0,0);
            dust.P2=new float4(19,0,0,.035f);dust.P3=new float4(1,-.18f,2,.82f);
            dust.ColA=Core;dust.ColB=Gold;dust.ColC=new float4(Fx.Kim.Dark,.68f);dust.Glow=.93f;dust.FadeOut=3*F;dust.Bounds=4f;r.Add(dust);
            var bend=Fx.Kim.Warp(t.Scar*F,math.max(2,t.Recovery/3)*F,new float3(0,1.05f,.12f),1.52f,.020f,0,.13f);
            bend.Name="thu-ty/refraction";bend.P0.w=0;bend.UseTargetPoint=true;r.Add(bend);
            r.Light(t.Scar*F,(math.max(2,t.Recovery/3)+math.max(2,t.Recovery/6))*F,new float3(0,.29f,0),Fx.Kim.Body*2.04f,3.55f,attack:0f);
            r.Light(t.Scar*F,math.max(2,t.Recovery/4)*F,new float3(0,1.12f,.06f),Fx.Kim.Hot*.62f,1.65f,attack:0f);
            r.Shake(t.Scar*F,.105f,.29f);
        }
    }
}
